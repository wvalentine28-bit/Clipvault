import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import log from '../logger';
import { getSettings } from '../db/repositories/settings';
import type { BrowserCompanionStatus, DownloadEntry, ScreenshotResult } from '../../shared/types';

/**
 * Browser Companion — a Playwright-controlled Chromium window for coursework.
 *
 * ACADEMIC INTEGRITY BOUNDARY (do not weaken this):
 * Every exported function here only performs actions the student explicitly
 * asked for in the UI: opening a URL they typed, navigating to it, highlighting
 * text they already selected, taking a screenshot, or filing a completed
 * download into a folder. Nothing in this module reads assessment content,
 * clicks answer choices, fills form fields, or scripts quiz/exam interaction.
 * Do not add such capabilities to this file.
 */

let browser: Browser | null = null;
let context: BrowserContext | null = null;
let page: Page | null = null;
const downloads: DownloadEntry[] = [];

function getCompanionDataDir(sub: string): string {
  const dir = path.join(app.getPath('userData'), sub);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const CATEGORY_BY_EXTENSION: Record<string, string> = {
  pdf: 'documents',
  doc: 'documents',
  docx: 'documents',
  txt: 'documents',
  png: 'images',
  jpg: 'images',
  jpeg: 'images',
  gif: 'images',
  webp: 'images',
  mp4: 'video',
  mov: 'video',
  zip: 'archives',
};

function categoryForExtension(ext: string): string {
  return CATEGORY_BY_EXTENSION[ext.toLowerCase()] ?? 'other';
}

async function ensureBrowser(): Promise<{ context: BrowserContext; page: Page }> {
  if (browser && context && page) {
    return { context, page };
  }

  browser = await chromium.launch({ headless: false });
  context = await browser.newContext({ acceptDownloads: true });

  const settings = getSettings();
  if (settings.distractionBlockerEnabled && settings.blockedDomains.length > 0) {
    await context.route('**/*', (route) => {
      const url = route.request().url();
      const isBlocked = settings.blockedDomains.some((domain) => url.includes(domain));
      if (isBlocked) {
        void route.abort();
      } else {
        void route.continue();
      }
    });
  }

  page = await context.newPage();
  page.on('download', (download) => {
    void (async () => {
      const suggested = download.suggestedFilename();
      const extension = path.extname(suggested).replace('.', '');
      const category = categoryForExtension(extension);
      const dir = path.join(getCompanionDataDir('downloads'), category);
      fs.mkdirSync(dir, { recursive: true });
      const destination = path.join(dir, suggested);
      await download.saveAs(destination);
      downloads.unshift({
        fileName: suggested,
        filePath: destination,
        category,
        savedAt: new Date().toISOString(),
      });
      log.info(`Browser companion saved download: ${destination}`);
    })();
  });

  browser.on('disconnected', () => {
    browser = null;
    context = null;
    page = null;
  });

  return { context, page };
}

export async function openCompanion(url: string): Promise<BrowserCompanionStatus> {
  const { page: activePage } = await ensureBrowser();
  await activePage.goto(url, { waitUntil: 'domcontentloaded' });
  return getCompanionStatus();
}

export async function navigateCompanion(url: string): Promise<BrowserCompanionStatus> {
  const { page: activePage } = await ensureBrowser();
  await activePage.goto(url, { waitUntil: 'domcontentloaded' });
  return getCompanionStatus();
}

export async function highlightCompanionSelection(
  color = '#fde047',
): Promise<{ highlighted: boolean }> {
  if (!page) return { highlighted: false };
  const highlighted = await page.evaluate((highlightColor) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return false;
    const range = selection.getRangeAt(0);
    const mark = document.createElement('mark');
    mark.style.backgroundColor = highlightColor;
    mark.style.color = 'inherit';
    try {
      range.surroundContents(mark);
    } catch {
      return false;
    }
    selection.removeAllRanges();
    return true;
  }, color);
  return { highlighted };
}

export async function takeCompanionScreenshot(): Promise<ScreenshotResult> {
  if (!page) throw new Error('Browser companion is not open. Call open() first.');
  const dir = getCompanionDataDir('screenshots');
  const takenAt = new Date().toISOString();
  const filePath = path.join(dir, `screenshot-${takenAt.replace(/[:.]/g, '-')}.png`);
  await page.screenshot({ path: filePath });
  return { filePath, takenAt };
}

export async function closeCompanion(): Promise<BrowserCompanionStatus> {
  await context?.close();
  await browser?.close();
  browser = null;
  context = null;
  page = null;
  return getCompanionStatus();
}

export function getCompanionStatus(): BrowserCompanionStatus {
  return { running: browser !== null, currentUrl: page?.url() ?? null };
}

export function listCompanionDownloads(): DownloadEntry[] {
  return [...downloads];
}
