import puppeteer, { Browser } from 'puppeteer';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';

function findSystemBrowserExecutable(): string | undefined {
  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Google\\Chrome\\Application\\chrome.exe') : '',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
  ].filter(Boolean) as string[];

  for (const exePath of candidates) {
    if (fs.existsSync(exePath)) {
      return exePath;
    }
  }
  return undefined;
}

export class PdfProvider {
  private static browserInstance: Browser | null = null;

  static async getBrowser(): Promise<Browser> {
    if (!this.browserInstance || !this.browserInstance.connected) {
      logger.info('Initializing Puppeteer headless browser instance...');
      const executablePath = findSystemBrowserExecutable();

      const launchOptions: any = {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu',
        ],
      };

      if (executablePath) {
        logger.info(`Using system browser binary at: ${executablePath}`);
        launchOptions.executablePath = executablePath;
      }

      this.browserInstance = await puppeteer.launch(launchOptions);
    }
    return this.browserInstance;
  }

  static async generatePdfBuffer(html: string): Promise<Buffer> {
    const browser = await this.getBrowser();
    const page = await browser.newPage();

    try {
      await page.setContent(html, {
        waitUntil: 'domcontentloaded',
        timeout: 30000,
      }).catch(() => {
        // Fallback if setContent times out
      });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        margin: {
          top: '10mm',
          bottom: '10mm',
          left: '12mm',
          right: '12mm',
        },
      });

      return Buffer.from(pdfBuffer);
    } finally {
      await page.close();
    }
  }

  static async closeBrowser(): Promise<void> {
    if (this.browserInstance) {
      await this.browserInstance.close();
      this.browserInstance = null;
    }
  }
}
