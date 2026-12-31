const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  // Desktop screenshots
  const desktopPage = await browser.newPage();
  await desktopPage.setViewport({ width: 1920, height: 1080 });
  await desktopPage.goto('http://localhost:3002/', { waitUntil: 'networkidle0' });

  // Hero section
  await desktopPage.screenshot({ path: '/tmp/landing-desktop-hero.png' });

  // Scroll to features section (approximate)
  await desktopPage.evaluate(() => window.scrollTo(0, 800));
  await desktopPage.waitForTimeout(500);
  await desktopPage.screenshot({ path: '/tmp/landing-desktop-features.png' });

  // Scroll to bottom (testimonials/CTA)
  await desktopPage.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await desktopPage.waitForTimeout(500);
  await desktopPage.screenshot({ path: '/tmp/landing-desktop-bottom.png' });

  // Full page
  await desktopPage.goto('http://localhost:3002/', { waitUntil: 'networkidle0' });
  await desktopPage.screenshot({ path: '/tmp/landing-desktop-full.png', fullPage: true });

  await desktopPage.close();

  // Mobile screenshots (375px width - iPhone SE)
  const mobilePage = await browser.newPage();
  await mobilePage.setViewport({ width: 375, height: 667 });
  await mobilePage.goto('http://localhost:3002/', { waitUntil: 'networkidle0' });

  // Hero section mobile
  await mobilePage.screenshot({ path: '/tmp/landing-mobile-hero.png' });

  // Scroll to features
  await mobilePage.evaluate(() => window.scrollTo(0, 600));
  await mobilePage.waitForTimeout(500);
  await mobilePage.screenshot({ path: '/tmp/landing-mobile-features.png' });

  // Scroll to bottom
  await mobilePage.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await mobilePage.waitForTimeout(500);
  await mobilePage.screenshot({ path: '/tmp/landing-mobile-bottom.png' });

  // Full page mobile
  await mobilePage.goto('http://localhost:3002/', { waitUntil: 'networkidle0' });
  await mobilePage.screenshot({ path: '/tmp/landing-mobile-full.png', fullPage: true });

  await mobilePage.close();
  await browser.close();

  console.log('Screenshots captured successfully!');
})();
