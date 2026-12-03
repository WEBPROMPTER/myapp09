import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  FileCode,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import capacitorConfigRaw from '../../easy_vscode_project/capacitor.config.json?raw';
import easyGuideRaw from '../../easy_vscode_project/EASY_APK_AND_EXE_GUIDE.md?raw';
import electronMainRaw from '../../easy_vscode_project/electron-main.js?raw';
import makeAndroidApkBatRaw from '../../easy_vscode_project/MAKE_ANDROID_APK.bat?raw';
import makeWindowsExeBatRaw from '../../easy_vscode_project/MAKE_WINDOWS_EXE.bat?raw';
import packageJsonRaw from '../../easy_vscode_project/package.json?raw';
import styleCssRaw from '../../easy_vscode_project/www/css/style.css?raw';
import indexHtmlRaw from '../../easy_vscode_project/www/index.html?raw';
import gameBoardJsRaw from '../../easy_vscode_project/www/js/game_board.js?raw';
import graphicsManagerJsRaw from '../../easy_vscode_project/www/js/graphics_manager.js?raw';
import languageManagerJsRaw from '../../easy_vscode_project/www/js/language_manager.js?raw';
import mainJsRaw from '../../easy_vscode_project/www/js/main.js?raw';
import resolutionManagerJsRaw from '../../easy_vscode_project/www/js/resolution_manager.js?raw';
import soundManagerJsRaw from '../../easy_vscode_project/www/js/sound_manager.js?raw';
import { LanguageCode, TRANSLATIONS } from '../managers/languageManager';
import { soundManager } from '../managers/soundManager';
import { buildOfflineZipBlob, ZipEntryInput } from '../utils/zipBuilder';

interface FlutterCodeModalProps {
  language: LanguageCode;
  onClose: () => void;
}

const EASY_VSCODE_FILES: ZipEntryInput[] = [
  { path: 'EASY_APK_AND_EXE_GUIDE.md', content: easyGuideRaw },
  { path: 'MAKE_WINDOWS_EXE.bat', content: makeWindowsExeBatRaw },
  { path: 'MAKE_ANDROID_APK.bat', content: makeAndroidApkBatRaw },
  { path: 'package.json', content: packageJsonRaw },
  { path: 'electron-main.js', content: electronMainRaw },
  { path: 'capacitor.config.json', content: capacitorConfigRaw },
  { path: 'www/index.html', content: indexHtmlRaw },
  { path: 'www/css/style.css', content: styleCssRaw },
  { path: 'www/js/main.js', content: mainJsRaw },
  { path: 'www/js/game_board.js', content: gameBoardJsRaw },
  { path: 'www/js/language_manager.js', content: languageManagerJsRaw },
  { path: 'www/js/resolution_manager.js', content: resolutionManagerJsRaw },
  { path: 'www/js/graphics_manager.js', content: graphicsManagerJsRaw },
  { path: 'www/js/sound_manager.js', content: soundManagerJsRaw },
];

interface TechLanguageCard {
  name: string;
  badge: string;
  files: string;
  purpose: string;
}

const TECH_STACK_CARDS: TechLanguageCard[] = [
  {
    name: 'JavaScript (Pure Vanilla JS — Zero Dart / Zero Environment Variable Hassle!)',
    badge: 'Main Game Code',
    files:
      'www/js/main.js, www/js/game_board.js, www/js/language_manager.js, www/js/resolution_manager.js, www/js/graphics_manager.js, www/js/sound_manager.js',
    purpose:
      'Easy, clean JavaScript files for VS Code. Runs 100% offline on PC, Electron Windows .EXE, Website 2 APK Builder, and Capacitor Android 5.0–17+ APK with Contact Number 03451273905 on Main Menu.',
  },
  {
    name: 'HTML5 & CSS3',
    badge: 'UI & 5:4 / 16:9 Auto-Fit',
    files: 'www/index.html, www/css/style.css',
    purpose:
      'Responsive UI scaling for 1280x1024 (5:4 Default), 16:9 widescreen, and Android 5.0+ small/large screens with zero black bars.',
  },
  {
    name: 'Electron + Windows Batch (.bat) Auto-Builders',
    badge: '1-Click Windows .EXE & Android .APK',
    files: 'electron-main.js, MAKE_WINDOWS_EXE.bat, MAKE_ANDROID_APK.bat',
    purpose:
      'Automatically finds Node.js, Android Studio JBR (JAVA_HOME), and Android SDK (ANDROID_HOME) inside the .bat script so you never have to fix Windows Environment Variables manually!',
  },
];

export const FlutterCodeModal: React.FC<FlutterCodeModalProps> = ({
  language,
  onClose,
}) => {
  const tr = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'guide' | 'code' | 'stack'>('guide');
  const [selectedFileIndex, setSelectedFileIndex] = useState(8); // www/js/main.js default
  const [copied, setCopied] = useState(false);

  const currentFile = EASY_VSCODE_FILES[selectedFileIndex];

  const handleCopy = async () => {
    soundManager.playClick();
    try {
      await navigator.clipboard.writeText(currentFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const buildStandaloneHtml = () =>
    [
      '<!DOCTYPE html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="UTF-8" />',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />',
      '<title>Jewels of Mehran - Offline Game</title>',
      '<style>',
      styleCssRaw,
      '</style>',
      '</head>',
      '<body>',
      '<div id="app-root"></div>',
      '<script>',
      languageManagerJsRaw,
      resolutionManagerJsRaw,
      graphicsManagerJsRaw,
      soundManagerJsRaw,
      gameBoardJsRaw,
      mainJsRaw,
      '</script>',
      '</body>',
      '</html>',
    ].join('\n');

  const WINDOWS_ZERO_INSTALL_LAUNCHER = [
    '@echo off',
    'setlocal',
    'title Jewels of Mehran - Offline Windows App',
    'set "GAME=%~dp0Jewels_of_Mehran.html"',
    'set "EDGE="',
    'if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" set "EDGE=%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"',
    'if not defined EDGE if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" set "EDGE=%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe"',
    'if defined EDGE (',
    '  start "Jewels of Mehran" "%EDGE%" --app="file:///%GAME%" --start-maximized',
    '  exit /b 0',
    ')',
    'if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" (',
    '  start "Jewels of Mehran" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="file:///%GAME%" --start-maximized',
    '  exit /b 0',
    ')',
    'start "" "%GAME%"',
    'exit /b 0',
  ].join('\r\n');

  const handleDownloadZip = () => {
    soundManager.playClick();
    const zipEntries = EASY_VSCODE_FILES.map((f) => ({
      path: `jewels_of_mehran_easy_js/${f.path}`,
      content: f.content,
    }));
    zipEntries.push(
      {
        path: 'jewels_of_mehran_easy_js/ZERO_INSTALL_WINDOWS/Jewels_of_Mehran.html',
        content: buildStandaloneHtml(),
      },
      {
        path: 'jewels_of_mehran_easy_js/ZERO_INSTALL_WINDOWS/PLAY_WINDOWS_APP.bat',
        content: WINDOWS_ZERO_INSTALL_LAUNCHER,
      }
    );
    const blob = buildOfflineZipBlob(zipEntries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jewels_of_mehran_easy_vscode_js.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  /**
   * Builds a 100% standalone single-file HTML game right in the browser!
   * Can be double-clicked on any PC offline OR dropped into Website 2 APK Builder
   * to generate an Android APK with ZERO SDK or Environment Variables!
   */
  const handleDownloadSingleHtml = () => {
    soundManager.playClick();
    const blob = new Blob([buildStandaloneHtml()], {
      type: 'text/html;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Jewels_of_Mehran_Offline_Game.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  const handleDownloadWindowsApp = () => {
    soundManager.playClick();
    const blob = buildOfflineZipBlob([
      {
        path: 'Jewels_of_Mehran_Windows/Jewels_of_Mehran.html',
        content: buildStandaloneHtml(),
      },
      {
        path: 'Jewels_of_Mehran_Windows/PLAY_WINDOWS_APP.bat',
        content: WINDOWS_ZERO_INSTALL_LAUNCHER,
      },
      {
        path: 'Jewels_of_Mehran_Windows/READ_ME.txt',
        content:
          'ZERO INSTALL — NO NODE, FLUTTER, SDK OR ENVIRONMENT VARIABLES!\n\n1. Extract this ZIP.\n2. Keep both files in the same folder.\n3. Double-click PLAY_WINDOWS_APP.bat.\n\nThe game opens in a dedicated Microsoft Edge app window and runs 100% offline. If Edge is unavailable it uses Chrome or your default browser.',
      },
    ]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Jewels_of_Mehran_Zero_Install_Windows_App.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5">
      <div className="w-full max-w-6xl h-[92vh] rounded-3xl border border-amber-400/40 bg-[#061b20] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="px-4 sm:px-6 py-4 bg-[#041216] border-b border-amber-400/20 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-amber-200">
              {tr.codeModalTitle}
            </h2>
            <p className="text-xs sm:text-sm text-teal-200/80">
              {tr.codeModalSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadWindowsApp}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-[#041820] font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{tr.downloadWindowsApp}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSingleHtml}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#041f18] font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span>{tr.downloadSingleHtml}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-[#05181d] font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{tr.downloadZip}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onClose();
              }}
              aria-label={tr.close}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-amber-100 font-bold text-xs sm:text-sm cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">{tr.close}</span>
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#072127] border-b border-amber-400/15 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('guide');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors ${
              activeTab === 'guide'
                ? 'bg-amber-400 text-[#05181d]'
                : 'bg-white/5 hover:bg-white/10 text-amber-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{tr.tabBuildGuide}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('code');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors ${
              activeTab === 'code'
                ? 'bg-amber-400 text-[#05181d]'
                : 'bg-white/5 hover:bg-white/10 text-amber-100'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>{tr.tabSourceFiles}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setActiveTab('stack');
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-colors ${
              activeTab === 'stack'
                ? 'bg-amber-400 text-[#05181d]'
                : 'bg-white/5 hover:bg-white/10 text-amber-100'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>{tr.tabTechStack}</span>
          </button>
        </div>

        {/* Content Body */}
        {activeTab === 'code' && (
          <div className="flex-1 min-h-0 flex flex-col md:flex-row">
            {/* File Sidebar */}
            <div
              dir="ltr"
              className="w-full md:w-72 border-b md:border-b-0 md:border-r border-amber-400/15 bg-[#05161a] p-3 overflow-x-auto md:overflow-y-auto jewel-scroll flex md:flex-col gap-1.5 shrink-0"
            >
              {EASY_VSCODE_FILES.map((file, idx) => {
                const selected = idx === selectedFileIndex;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      setSelectedFileIndex(idx);
                      setCopied(false);
                    }}
                    className={`px-3 py-2.5 rounded-xl text-left font-mono text-xs sm:text-sm flex items-center gap-2.5 cursor-pointer shrink-0 transition-colors ${
                      selected
                        ? 'bg-emerald-800/80 text-amber-200 border border-amber-400/50 font-bold'
                        : 'bg-white/[0.03] hover:bg-white/[0.08] text-slate-200 border border-transparent'
                    }`}
                  >
                    <FileCode className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="truncate">{file.path}</span>
                  </button>
                );
              })}
            </div>

            {/* Code Viewer */}
            <div className="flex-1 min-h-0 flex flex-col bg-[#030e11]">
              <div
                dir="ltr"
                className="px-4 py-2.5 bg-[#061a20] border-b border-white/10 flex items-center justify-between gap-2"
              >
                <span className="font-mono text-xs sm:text-sm text-emerald-300 font-semibold truncate">
                  {currentFile.path}
                </span>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-xs font-bold cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>{tr.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{tr.copyFile}</span>
                    </>
                  )}
                </button>
              </div>

              <pre
                dir="ltr"
                className="flex-1 overflow-auto jewel-scroll p-4 text-xs sm:text-[13px] leading-relaxed font-mono text-amber-50/95 select-text"
              >
                <code>{currentFile.content}</code>
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'guide' && (
          <div
            dir="ltr"
            className="flex-1 overflow-y-auto jewel-scroll p-5 sm:p-8 bg-[#041317] select-text"
          >
            <div className="max-w-4xl mx-auto space-y-4">
              <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm leading-relaxed text-emerald-50/95 bg-[#072026] border border-amber-400/25 rounded-2xl p-5 sm:p-6">
                {easyGuideRaw}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'stack' && (
          <div
            dir="ltr"
            className="flex-1 overflow-y-auto jewel-scroll p-5 sm:p-8 bg-[#041317] select-text"
          >
            <div className="max-w-4xl mx-auto grid grid-cols-1 gap-4">
              {TECH_STACK_CARDS.map((card) => (
                <div
                  key={card.name}
                  className="rounded-2xl bg-[#072127] border border-amber-400/25 p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-amber-200">
                      {card.name}
                    </h3>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-xs font-bold">
                      {card.badge}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-teal-300 break-all">
                    {card.files}
                  </div>
                  <p className="text-xs sm:text-sm text-amber-50/85 leading-relaxed">
                    {card.purpose}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
