import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const baseUrl = process.env.GENIUS_LAB_URL ?? 'http://127.0.0.1:5173';
const chromePath = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const outputDir = path.resolve('docs/screenshots');

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true
});

async function capture(page, name) {
  await page.screenshot({
    path: path.join(outputDir, name),
    fullPage: true
  });
  console.log(`captured ${name}`);
}

try {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 1000 },
    deviceScaleFactor: 1
  });

  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await capture(page, '01-setup-screen.png');

  await page.getByRole('button', { name: 'بدء الجولة التعليمية' }).click();
  await page.waitForSelector('.item-card');
  await page.waitForTimeout(900);
  await capture(page, '02-gameplay-screen.png');

  const bins = page.locator('.smart-bin');

  await bins.nth(1).click();
  await page.waitForSelector('.feedback-overlay');
  await capture(page, '03-educational-feedback.png');

  await page.getByRole('button', { name: 'فهمت السبب، تابع' }).click();
  await page.waitForTimeout(250);

  const correctSequenceAfterFirstMistake = [1, 2, 0, 1, 2, 0, 2];
  for (const binIndex of correctSequenceAfterFirstMistake) {
    await bins.nth(binIndex).click();
    await page.waitForTimeout(1050);
  }

  await page.waitForSelector('.review-badge', { timeout: 5000 });
  await capture(page, '04-recovery-round.png');
  await bins.nth(0).click();

  await page.waitForSelector('.summary-screen', { timeout: 7000 });
  await capture(page, '05-summary-screen.png');
} finally {
  await browser.close();
}
