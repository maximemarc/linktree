import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:3002/', { waitUntil: 'networkidle0' });
  await page.screenshot({ path: '/tmp/landing-page-screenshot.png', fullPage: true });
  await browser.close();
  console.log('Screenshot saved to /tmp/landing-page-screenshot.png');
})();
