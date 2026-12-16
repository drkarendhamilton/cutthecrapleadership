// Renders the workbook HTML files to PDF. Run: node tools/course/workbook_pdf.js /tmp/wb
// Uses Playwright (playwright-core) with a local Chrome.
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PW || 'playwright-core');
(async () => {
  const dir = process.argv[2] || '/tmp/wb';
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage();
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('-workbook.html'))) {
    await p.goto('file://' + path.join(dir, f), { waitUntil: 'networkidle' }).catch(() => {});
    await p.evaluate(() => document.fonts.ready);
    const title = await p.$eval('h1', e => e.textContent);
    await p.pdf({ path: path.join(dir, f.replace('.html', '.pdf')), format: 'Letter', printBackground: true, displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="width:100%;font:8px Helvetica,Arial,sans-serif;color:#7D6E62;padding:0 .75in;display:flex;justify-content:space-between"><span>${title.replace(/[<&]/g, '')} · Course Workbook</span><span>Cut the Crap Leadership™ · <span class="pageNumber"></span></span></div>`,
      margin: { top: '0.7in', bottom: '0.8in', left: '0.75in', right: '0.75in' } });
    console.log(f);
  }
  await b.close();
})();
