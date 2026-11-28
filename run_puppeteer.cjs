const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  try {
    const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const page = await browser.newPage();
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
    const rootHtml = await page.$eval('#root', el => el.innerHTML);
    fs.writeFileSync('root_html.txt', rootHtml);
    console.log("Wrote HTML to root_html.txt");
    await page.screenshot({ path: 'screenshot.png' });
    
    await browser.close();
  } catch (err) {
    console.error("Puppeteer error:", err);
  }
})();
