import { GraphicsProfile } from '../managers/graphicsManager';
import { soundManager } from '../managers/soundManager';
import {
  ALL_PAKISTANI_ITEMS,
  ITEM_PALETTES,
  PakistaniItem,
} from './pakistaniRenderer';

export const GRID_SIZE = 8;
export const MOVES_PER_LEVEL = 30;

export interface TileEntity {
  id: number;
  type: PakistaniItem;
  row: number;
  col: number;
  renderX: number;
  renderY: number;
  scale: number;
  matched: boolean;
}

export interface CrushParticle {
  x: number; // grid units (0..8)
  y: number; // grid units (0..8)
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface FloatingScoreText {
  x: number;
  y: number;
  points: number;
  combo: number;
  praiseTier: number;
  life: number;
  maxLife: number;
}

export type EnginePhase =
  | 'idle'
  | 'swapping'
  | 'reverting'
  | 'clearing'
  | 'falling'
  | 'levelComplete'
  | 'gameOver';

/** Per-level mission: crush a fixed number of specific treasures (e.g. 7 mangoes, 8 moons). */
export interface LevelTarget {
  item: PakistaniItem;
  required: number;
  collected: number;
}

/** Small deterministic PRNG so every level always has the same targets on every replay. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Level 1-2: two targets, Level 3+: three targets. Counts grow gently with the level. */
export function generateLevelTargets(lvl: number): LevelTarget[] {
  const level = Math.max(1, Math.floor(lvl));
  const rand = mulberry32(level * 7919 + 1013);
  const pool = [...ALL_PAKISTANI_ITEMS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const count = level < 3 ? 2 : 3;
  const base = Math.min(22, 6 + level);
  return Array.from({ length: count }, (_, i) => ({
    item: pool[i],
    required: Math.min(23, base + (i === 1 ? 1 : 0)),
    collected: 0,
  }));
}

export function targetsProgressPercent(targets: LevelTarget[]): number {
  if (targets.length === 0) return 0;
  let required = 0;
  let collected = 0;
  for (const t of targets) {
    required += t.required;
    collected += Math.min(t.collected, t.required);
  }
  return Math.min(100, Math.round((collected / Math.max(1, required)) * 100));
}

export function isLevelTargetsComplete(targets: LevelTarget[]): boolean {
  return targets.length > 0 && targets.every((t) => t.collected >= t.required);
}

export interface HudSnapshot {
  level: number;
  score: number;
  targetScore: number;
  movesLeft: number;
  combo: number;
  streak: number;
  praiseTier: number;
  targets: LevelTarget[];
  phase: EnginePhase;
  reshuffleBanner: boolean;
}

export class Match3GameEngine {
  public grid: (TileEntity | null)[][] = [];
  public particles: CrushParticle[] = [];
  public shockwaves: ShockwaveRing[] = [];
  public floatingTexts: FloatingScoreText[] = [];

  public level = 1;
  public score = 0;
  public targetScore = 1500;
  public movesLeft = MOVES_PER_LEVEL;
  public combo = 0;
  public streak = 0;
  public praiseTier = 0;
  public praiseTimer = 0;
  public targets: LevelTarget[] = generateLevelTargets(1);
  public phase: EnginePhase = 'idle';

  public selectedCell: { r: number; c: number } | null = null;
  public hintCells: [{ r: number; c: number }, { r: number; c: number }] | null = null;
  public reshuffleBannerTimer = 0;
  public elapsedSec = 0;

  private nextTileId = 1;
  private swapPair: [{ r: number; c: number }, { r: number; c: number }] | null = null;
  private clearTimer = 0;
  private idleTimer = 0;
  private onHudUpdate: (snap: HudSnapshot) => void;

  constructor(onHudUpdate: (snap: HudSnapshot) => void) {
    this.onHudUpdate = onHudUpdate;
    this.startLevel(1);
  }

  public computeTargetScore(lvl: number): number {
    return 1500 + (lvl - 1) * 750;
  }

  public startLevel(lvl: number): void {
    this.level = Math.max(1, lvl);
    this.score = 0;
    this.targetScore = this.computeTargetScore(this.level);
    this.movesLeft = MOVES_PER_LEVEL;
    this.combo = 0;
    this.streak = 0;
    this.praiseTier = 0;
    this.praiseTimer = 0;
    this.targets = generateLevelTargets(this.level);
    this.phase = 'idle';
    this.selectedCell = null;
    this.hintCells = null;
    this.idleTimer = 0;
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.generatePlayableBoard();
    this.emitHud();
  }

  private randomItem(): PakistaniItem {
    return ALL_PAKISTANI_ITEMS[
      Math.floor(Math.random() * ALL_PAKISTANI_ITEMS.length)
    ];
  }

  private generatePlayableBoard(): void {
    let attempts = 0;
    do {
      attempts++;
      this.grid = Array.from({ length: GRID_SIZE }, () =>
        Array.from({ length: GRID_SIZE }, () => null)
      );

      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          let candidate: PakistaniItem;
          do {
            candidate = this.randomItem();
          } while (this.causesImmediateMatch(r, c, candidate));

          this.grid[r][c] = {
            id: this.nextTileId++,
            type: candidate,
            row: r,
            col: c,
            renderX: c,
            renderY: r,
            scale: 1,
            matched: false,
          };
        }
      }
    } while (!this.findFirstValidMove() && attempts < 50);
  }

  private causesImmediateMatch(
    r: number,
    c: number,
    type: PakistaniItem
  ): boolean {
    if (
      c >= 2 &&
      this.grid[r][c - 1]?.type === type &&
      this.grid[r][c - 2]?.type === type
    ) {
      return true;
    }
    if (
      r >= 2 &&
      this.grid[r - 1][c]?.type === type &&
      this.grid[r - 2][c]?.type === type
    ) {
      return true;
    }
    return false;
  }

  public handleCellTap(r: number, c: number): void {
    if (this.phase !== 'idle') return;
    if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return;
    this.idleTimer = 0;
    this.hintCells = null;

    if (!this.selectedCell) {
      this.selectedCell = { r, c };
      soundManager.playClick();
      return;
    }

    if (this.selectedCell.r === r && this.selectedCell.c === c) {
      this.selectedCell = null;
      return;
    }

    const dist =
      Math.abs(this.selectedCell.r - r) + Math.abs(this.selectedCell.c - c);
    if (dist === 1) {
      const from = this.selectedCell;
      this.selectedCell = null;
      this.trySwap(from, { r, c });
    } else {
      this.selectedCell = { r, c };
      soundManager.playClick();
    }
  }

  public handleDirectionalSwipe(
    r: number,
    c: number,
    dr: number,
    dc: number
  ): void {
    if (this.phase !== 'idle') return;
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE) return;
    this.idleTimer = 0;
    this.hintCells = null;
    this.selectedCell = null;
    this.trySwap({ r, c }, { r: nr, c: nc });
  }

  private trySwap(
    a: { r: number; c: number },
    b: { r: number; c: number }
  ): void {
    this.swapPair = [a, b];
    this.swapCellsInGrid(a, b);
    soundManager.playSwap();
    this.phase = 'swapping';
  }

  private swapCellsInGrid(
    a: { r: number; c: number },
    b: { r: number; c: number }
  ): void {
    const tileA = this.grid[a.r][a.c];
    const tileB = this.grid[b.r][b.c];
    this.grid[a.r][a.c] = tileB;
    this.grid[b.r][b.c] = tileA;
    if (tileA) {
      tileA.row = b.r;
      tileA.col = b.c;
    }
    if (tileB) {
      tileB.row = a.r;
      tileB.col = a.c;
    }
  }

  public update(
    dt: number,
    gfx: GraphicsProfile,
    crushEffectEnabled: boolean
  ): void {
    const safeDt = Math.min(dt, 0.05);
    this.elapsedSec += safeDt;

    // Praise banners (Good / Excellent / Amazing) remain visible briefly.
    if (this.praiseTimer > 0) {
      this.praiseTimer = Math.max(0, this.praiseTimer - safeDt);
      if (this.praiseTimer === 0) {
        this.praiseTier = 0;
        this.emitHud();
      }
    }

    if (this.reshuffleBannerTimer > 0) {
      this.reshuffleBannerTimer = Math.max(0, this.reshuffleBannerTimer - safeDt);
      if (this.reshuffleBannerTimer === 0) this.emitHud();
    }

    // Update Blast Particles & Shockwaves
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vy += 9.5 * safeDt;
      p.life -= safeDt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= safeDt;
      const progress = 1 - s.life / s.maxLife;
      s.radius = s.maxRadius * progress;
      if (s.life <= 0) this.shockwaves.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.y -= 1.25 * safeDt;
      f.life -= safeDt;
      if (f.life <= 0) this.floatingTexts.splice(i, 1);
    }

    if (this.phase === 'idle') {
      this.idleTimer += safeDt;
      if (this.idleTimer >= 4.5 && !this.hintCells) {
        this.hintCells = this.findFirstValidMove();
      }
      return;
    }

    const swapSpeed = 1 / Math.max(0.05, gfx.swapDurationSec);

    if (this.phase === 'swapping') {
      if (this.animateTilesTowardGrid(safeDt, swapSpeed)) {
        const matches = this.findAllMatches();
        if (matches.length === 0) {
          // Revert invalid swap
          if (this.swapPair) {
            this.swapCellsInGrid(this.swapPair[0], this.swapPair[1]);
          }
          soundManager.playInvalidSwap();
          this.streak = 0;
          this.praiseTier = 0;
          this.praiseTimer = 0;
          this.phase = 'reverting';
          this.emitHud();
        } else {
          this.movesLeft = Math.max(0, this.movesLeft - 1);
          this.combo = 1;
          this.streak += 1;
          this.triggerMatches(matches, gfx, crushEffectEnabled);
        }
      }
      return;
    }

    if (this.phase === 'reverting') {
      if (this.animateTilesTowardGrid(safeDt, swapSpeed)) {
        this.phase = 'idle';
      }
      return;
    }

    if (this.phase === 'clearing') {
      this.clearTimer -= safeDt;
      const totalDur = crushEffectEnabled ? 0.19 : 0.04;
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const t = this.grid[r][c];
          if (t && t.matched) {
            t.scale = crushEffectEnabled
              ? Math.max(0, this.clearTimer / totalDur)
              : 0;
          }
        }
      }
      if (this.clearTimer <= 0) {
        this.collapseColumnsAndSpawnNew();
        this.phase = 'falling';
      }
      return;
    }

    if (this.phase === 'falling') {
      if (this.animateTilesTowardGrid(safeDt, gfx.fallSpeedCellsPerSec)) {
        const cascade = this.findAllMatches();
        if (cascade.length > 0) {
          this.combo += 1;
          this.triggerMatches(cascade, gfx, crushEffectEnabled);
        } else {
          this.combo = 0;
          if (isLevelTargetsComplete(this.targets)) {
            // Award bonus points for unused moves!
            if (this.movesLeft > 0) {
              this.score += this.movesLeft * 40;
            }
            this.phase = 'levelComplete';
            soundManager.playWin();
            this.emitHud();
          } else if (this.movesLeft <= 0) {
            this.phase = 'gameOver';
            soundManager.playGameOver();
            this.emitHud();
          } else {
            if (!this.findFirstValidMove()) {
              this.generatePlayableBoard();
              this.reshuffleBannerTimer = 2.2;
            }
            this.phase = 'idle';
            this.emitHud();
          }
        }
      }
    }
  }

  private animateTilesTowardGrid(dt: number, speed: number): boolean {
    let settled = true;
    const step = speed * dt;

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const t = this.grid[r][c];
        if (!t) continue;
        const dx = t.col - t.renderX;
        const dy = t.row - t.renderY;
        if (Math.abs(dx) > 0.008) {
          settled = false;
          t.renderX += Math.sign(dx) * Math.min(Math.abs(dx), step);
        } else {
          t.renderX = t.col;
        }
        if (Math.abs(dy) > 0.008) {
          settled = false;
          t.renderY += Math.sign(dy) * Math.min(Math.abs(dy), step);
        } else {
          t.renderY = t.row;
        }
      }
    }
    return settled;
  }

  private findAllMatches(): { r: number; c: number }[] {
    const visited = new Set<string>();
    const result: { r: number; c: number }[] = [];

    const mark = (r: number, c: number) => {
      const key = `${r},${c}`;
      if (!visited.has(key)) {
        visited.add(key);
        result.push({ r, c });
      }
    };

    // Horizontal matches (3+)
    for (let r = 0; r < GRID_SIZE; r++) {
      let run = 1;
      for (let c = 1; c <= GRID_SIZE; c++) {
        const prev = this.grid[r][c - 1];
        const curr = c < GRID_SIZE ? this.grid[r][c] : null;
        if (curr && prev && curr.type === prev.type) {
          run++;
        } else {
          if (run >= 3) {
            for (let k = c - run; k < c; k++) mark(r, k);
          }
          run = 1;
        }
      }
    }

    // Vertical matches (3+)
    for (let c = 0; c < GRID_SIZE; c++) {
      let run = 1;
      for (let r = 1; r <= GRID_SIZE; r++) {
        const prev = this.grid[r - 1][c];
        const curr = r < GRID_SIZE ? this.grid[r][c] : null;
        if (curr && prev && curr.type === prev.type) {
          run++;
        } else {
          if (run >= 3) {
            for (let k = r - run; k < r; k++) mark(k, c);
          }
          run = 1;
        }
      }
    }

    return result;
  }

  private triggerMatches(
    matches: { r: number; c: number }[],
    gfx: GraphicsProfile,
    crushEffectEnabled: boolean
  ): void {
    // Score formula: 50 per item * combo multiplier + extra length bonus for 4+ / 5+
    const lengthBonus = matches.length >= 5 ? 250 : matches.length === 4 ? 100 : 0;
    const points = (matches.length * 50 + lengthBonus) * this.combo;
    this.score += points;

    // Encourage both uninterrupted successful swaps and cascade chains.
    const encouragementChain = Math.max(this.streak, this.combo);
    this.praiseTier =
      encouragementChain >= 6
        ? 4
        : encouragementChain === 5
          ? 3
          : encouragementChain === 4
            ? 2
            : encouragementChain === 3
              ? 1
              : 0;
    if (this.praiseTier > 0) this.praiseTimer = 1.25;

    soundManager.playCrush(this.combo, matches.length);

    let sumX = 0;
    let sumY = 0;

    for (const { r, c } of matches) {
      const tile = this.grid[r][c];
      if (!tile) continue;
      tile.matched = true;
      sumX += c + 0.5;
      sumY += r + 0.5;

      // Count this crushed treasure towards the level mission
      const missionTarget = this.targets.find((t) => t.item === tile.type);
      if (missionTarget && missionTarget.collected < missionTarget.required) {
        missionTarget.collected += 1;
      }

      // Spawn blast / glow / particle explosion ONLY when Crush Effect is ON
      if (crushEffectEnabled) {
        const pal = ITEM_PALETTES[tile.type];
        const count = gfx.particlesPerCrush;
        for (let i = 0; i < count; i++) {
          const angle =
            (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
          const speed = 1.6 + Math.random() * 4.2;
          this.particles.push({
            x: c + 0.5,
            y: r + 0.5,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.1,
            life: 0.35 + Math.random() * 0.25,
            maxLife: 0.55,
            size: 0.06 + Math.random() * 0.07,
            color: i % 3 === 0 ? pal.light : pal.main,
          });
        }

        if (gfx.enableFacetsAndBevels) {
          this.shockwaves.push({
            x: c + 0.5,
            y: r + 0.5,
            radius: 0.1,
            maxRadius: 0.85,
            life: 0.28,
            maxLife: 0.28,
            color: pal.light,
          });
        }
      } else {
        // Crush Effect OFF: disappear cleanly & immediately with zero particles
        tile.scale = 0;
      }
    }

    if (crushEffectEnabled && matches.length > 0) {
      this.floatingTexts.push({
        x: sumX / matches.length,
        y: sumY / matches.length,
        points,
        combo: this.combo,
        praiseTier: this.praiseTier,
        life: 0.85,
        maxLife: 0.85,
      });
    }

    this.clearTimer = crushEffectEnabled ? 0.19 : 0.03;
    this.phase = 'clearing';
    this.emitHud();
  }

  private collapseColumnsAndSpawnNew(): void {
    for (let c = 0; c < GRID_SIZE; c++) {
      let writeRow = GRID_SIZE - 1;
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        const tile = this.grid[r][c];
        if (tile && !tile.matched) {
          this.grid[writeRow][c] = tile;
          tile.row = writeRow;
          tile.col = c;
          writeRow--;
        }
      }

      let aboveTop = 1;
      while (writeRow >= 0) {
        this.grid[writeRow][c] = {
          id: this.nextTileId++,
          type: this.randomItem(),
          row: writeRow,
          col: c,
          renderX: c,
          renderY: -aboveTop,
          scale: 1,
          matched: false,
        };
        writeRow--;
        aboveTop++;
      }
    }
  }

  private findFirstValidMove():
    | [{ r: number; c: number }, { r: number; c: number }]
    | null {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (c + 1 < GRID_SIZE) {
          this.swapCellsInGrid({ r, c }, { r, c: c + 1 });
          const has = this.findAllMatches().length > 0;
          this.swapCellsInGrid({ r, c }, { r, c: c + 1 });
          if (has) return [{ r, c }, { r, c: c + 1 }];
        }
        if (r + 1 < GRID_SIZE) {
          this.swapCellsInGrid({ r, c }, { r: r + 1, c });
          const has = this.findAllMatches().length > 0;
          this.swapCellsInGrid({ r, c }, { r: r + 1, c });
          if (has) return [{ r, c }, { r: r + 1, c }];
        }
      }
    }
    return null;
  }

  private emitHud(): void {
    this.onHudUpdate({
      level: this.level,
      score: this.score,
      targetScore: this.targetScore,
      movesLeft: this.movesLeft,
      combo: this.combo,
      streak: this.streak,
      praiseTier: this.praiseTier,
      targets: this.targets.map((t) => ({ ...t })),
      phase: this.phase,
      reshuffleBanner: this.reshuffleBannerTimer > 0,
    });
  }
}
