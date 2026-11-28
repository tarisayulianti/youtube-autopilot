const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    page.on('pageerror', err => console.error('BROWSER ERROR:', err.message));
    
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
    console.log("Page loaded!");
    await browser.close();
  } catch (err) {
    console.error("Puppeteer error:", err);
  }
})();
