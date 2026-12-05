// v2: visual HeyGen slide builder. Usage: node build2.js spec.js transcripts.json outDir
// One PowerPoint per teaching video; narration in speaker notes; bottom-right (x>7.6", y>3.4") kept clear for the avatar.
const pptxgen = require('pptxgenjs');
const path = require('path'), fs = require('fs');
const React = require('react'), RDS = require('react-dom/server'), sharp = require('sharp');
const PI = require('react-icons/pi');
const { applyTheme } = require('/root/.claude/skills/synced/042f68b5-674f-4490-91d0-899e4fed8388_c8118fe0-2f64-4793-bbdb-a4967ef99e4c/pptx/scripts/apply_theme.js');

const [, , specFile, txFile, outDir] = process.argv;
const spec = require(path.resolve(specFile));
let transcripts = JSON.parse(fs.readFileSync(txFile, 'utf8'));
if (!Array.isArray(transcripts)) transcripts = (transcripts[spec.src] || transcripts).videos;
fs.mkdirSync(outDir, { recursive: true });

const THEME = { name: 'Cut the CRAP Leadership', headFontFace: 'Cambria', bodyFontFace: 'Calibri',
  colors: { dk1: '3B302A', lt1: 'FFFFFF', dk2: '2A211C', lt2: 'FBF7F1', accent1: 'A8703F', accent2: '8A5A31', accent3: 'E6DCCF', accent4: '7A6A5E', accent5: 'C9A27A', accent6: 'F3ECE2', hlink: '8A5A31', folHlink: '7A6A5E' } };
const H = THEME.colors;
const LOGO_DARK = path.join(__dirname, 'assets/logo-dark.png'), LOGO_LIGHT = path.join(__dirname, 'assets/logo-light.png');
const GOLD_SCISSORS = path.join(__dirname, 'assets/gold-scissors.png'), SCISSORS_RATIO = 145 / 210; // Dr. K's gold scissors from the logo
const KAREN = path.join(__dirname, 'assets/karen.jpg');
const X0 = 0.6, CW = 7.3; // safe content column 0.6"–7.9"

const LIB = require('./photolib.js');
const PHOTO_DIR = path.join(__dirname, 'photos');
const photoCache = {};
async function photoFile(file, w, h) {
  const buf = await sharp(file).resize(Math.round(w * 220), Math.round(h * 220), { fit: 'cover', position: 'top' }).jpeg({ quality: 85 }).toBuffer();
  return 'image/jpeg;base64,' + buf.toString('base64');
}
async function photoData(id, w, h) { // crop a downloaded Unsplash photo to the box's shape, focusing on the most interesting area
  const key = id + w + 'x' + h; if (photoCache[key]) return photoCache[key];
  const px = Math.round(w * 220), py = Math.round(h * 220);
  const buf = await sharp(path.join(PHOTO_DIR, id + '.jpg')).resize(px, py, { fit: 'cover', position: sharp.strategy.attention }).jpeg({ quality: 82 }).toBuffer();
  return (photoCache[key] = 'image/jpeg;base64,' + buf.toString('base64'));
}
const credits = [];
const iconCache = {};
async function icon(name, color) {
  const key = name + color; if (iconCache[key]) return iconCache[key];
  const I = PI[name]; if (!I) throw new Error('No icon ' + name);
  const svg = RDS.renderToStaticMarkup(React.createElement(I, { size: 512, color: '#' + color }));
  const buf = await sharp(Buffer.from(svg)).resize(512, 512).png().toBuffer();
  return (iconCache[key] = 'image/png;base64,' + buf.toString('base64'));
}

async function build(video) {
  const norm = (x) => x.replace(/[’']/g, "'");
  const tx = transcripts.find(t => norm(t.title) === norm(video.lesson));
  if (!tx) throw new Error('No transcript for ' + video.lesson);
  const used = video.slides.flatMap(s => s.n).map(x => parseInt(x, 10)).filter((x, i, a) => i === 0 || x !== a[i - 1]);
  if (JSON.stringify(used) !== JSON.stringify(tx.paras.map((_, i) => i))) throw new Error(`${video.file}: notes must cover every paragraph in order (got ${used})`);

  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';
  pres.author = 'Dr. Karen Hamilton'; pres.company = 'Cut the CRAP Leadership'; pres.title = video.lesson;
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const footer = `${spec.course}  ·  ${video.module || spec.module}`;
  pres.defineSlideMaster({ title: 'Dark', background: { color: H.dk1 },
    objects: [{ text: { text: footer, options: { x: X0, y: 5.15, w: 6.5, h: 0.28, fontSize: 10, color: C.accent5, margin: 0 } } }] });
  pres.defineSlideMaster({ title: 'Light', background: { color: H.lt2 },
    objects: [
      { placeholder: { options: { name: 'title', type: 'title', x: X0, y: 0.4, w: 7.3, h: 0.75, fontFace: THEME.headFontFace, fontSize: 30, color: C.text1, align: 'left', valign: 'top', margin: 0 }, text: '' } },
      { text: { text: footer, options: { x: X0, y: 5.15, w: 6.5, h: 0.28, fontSize: 10, color: C.accent4, margin: 0 } } },
      { image: { path: LOGO_DARK, x: 8.15, y: 0.42, w: 1.25, h: 0.29 } }] });
  pres.defineSlideMaster({ title: 'Split', background: { color: H.lt2 },
    objects: [
      { rect: { x: 0, y: 0, w: 3.3, h: 5.625, fill: { color: H.dk1 }, line: { color: H.dk1 } } },
      { text: { text: footer, options: { x: X0, y: 4.85, w: 2.5, h: 0.5, fontSize: 9, color: C.accent5, margin: 0, valign: 'bottom' } } },
      { image: { path: LOGO_DARK, x: 8.15, y: 0.42, w: 1.25, h: 0.29 } }] });

  const T = (sl, text, o) => sl.addText(text, Object.assign({ isTextBox: true, margin: 0 }, o));
  const oval = (sl, x, y, d, fill, name = 'Circle') => sl.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill }, objectName: name });
  const rect = (sl, x, y, w, h, fill, o = {}) => sl.addShape(o.round === false ? pres.shapes.RECTANGLE : pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, fill: { color: fill }, line: { color: o.line || fill, width: 0.75 }, objectName: o.name || 'Panel' }, o.round === false ? {} : { rectRadius: o.r ?? 0.1 }, o.shadow ? { shadow: { type: 'outer', color: '3B302A', opacity: 0.12, blur: 8, offset: 3, angle: 90 } } : {}));
  const gold = (sl, x, y, w) => sl.addImage({ path: GOLD_SCISSORS, x, y: y + (w - w * SCISSORS_RATIO) / 2, w, h: w * SCISSORS_RATIO, altText: 'Gold scissors' });
  const ic = async (sl, name, color, x, y, d) => name === 'PiScissorsBold' ? gold(sl, x, y, d) : sl.addImage({ data: await icon(name, color), x, y, w: d, h: d, altText: name.replace(/^Pi|Bold$/g, '') + ' icon' });
  const badge = async (sl, name, x, y, d, fill = H.accent1, fg = 'FFFFFF') => { if (name === 'PiScissorsBold') { oval(sl, x, y, d, fill === H.dk1 ? '4A3D35' : H.dk1, 'Icon circle'); gold(sl, x + d * 0.14, y + d * 0.14, d * 0.72); return; } oval(sl, x, y, d, fill, 'Icon circle'); await ic(sl, name, fg, x + d * 0.22, y + d * 0.22, d * 0.56); };
  const light = (title) => { const s = pres.addSlide({ masterName: 'Light' }); if (title) s.addText(title, { placeholder: 'title', fontSize: title.length > 44 ? 18 : title.length > 34 ? 20 : title.length > 28 ? 25 : 30 }); return s; };
  const dark = () => pres.addSlide({ masterName: 'Dark' });
  const photo = async (sl, key, x, y, w, h) => { const id = LIB[key] || key; credits.push(`${video.file}: https://images.unsplash.com/photo-${id}`); sl.addImage({ data: await photoData(id, w, h), x, y, w, h, altText: 'Photo' }); };
  const eyebrow = (sl, text, x, y, w, color) => T(sl, text.toUpperCase(), { x, y, w, h: 0.32, fontSize: 13, bold: true, charSpacing: 4, color });

  for (const s of video.slides) {
    let sl;
    switch (s.t) {
      case 'title': {
        sl = dark();
        const tw = s.photo ? 4.6 : 6.0;
        if (s.photo) {
          await photo(sl, s.photo, 5.5, 0, 4.5, 5.625);
          await badge(sl, s.icon || 'PiScissorsBold', 5.05, 0.55, 0.9, H.accent1);
        } else {
          oval(sl, 6.1, -1.1, 4.6, '4A3D35', 'Decor circle');
          if ((s.icon || 'PiScissorsBold') === 'PiScissorsBold') gold(sl, 6.7, 0.2, 2.6);
          else { oval(sl, 6.75, -0.45, 3.3, H.accent1, 'Icon circle'); await ic(sl, s.icon, 'FFFFFF', 7.6, 0.4, 1.6); }
        }
        sl.addImage({ path: LOGO_LIGHT, x: X0, y: 0.5, w: 2.4, h: 0.56 });
        eyebrow(sl, s.eyebrow, X0, 1.8, tw, C.accent5);
        T(sl, s.title, { x: X0, y: 2.2, w: tw, h: 1.55, fontFace: THEME.headFontFace, fontSize: s.title.length > 36 ? (s.photo ? 28 : 32) : (s.photo ? 34 : 40), color: C.background2, valign: 'top', fit: 'shrink' });
        if (s.sub) T(sl, s.sub, { x: X0, y: 3.85, w: tw, h: 0.75, fontSize: 18, italic: true, color: C.accent3, valign: 'top' });
        break; }
      case 'statement': {
        sl = pres.addSlide({ masterName: 'Split' });
        if (s.photo) { await photo(sl, s.photo, 0, 0, 3.3, 4.75); await badge(sl, s.icon || 'PiQuotesBold', 2.85, 0.55, 0.9, H.accent1); }
        else await badge(sl, s.icon || 'PiQuotesBold', 0.75, 1.55, 1.8, H.accent1);
        T(sl, s.text, { x: 3.8, y: 1.0, w: 5.6, h: 2.2, fontFace: THEME.headFontFace, fontSize: 32, color: C.text1, valign: 'middle', fit: 'shrink' });
        if (s.sub) T(sl, s.sub, { x: 3.8, y: 3.35, w: 3.7, h: 1.2, fontSize: 18, italic: true, color: C.accent2, valign: 'top', fit: 'shrink' });
        break; }
      case 'quote': {
        sl = dark();
        if (s.photo) await photo(sl, s.photo, 6.0, 0, 4.0, 5.625);
        else await ic(sl, 'PiQuotesFill', '5A4A40', 6.4, 0.3, 3.0);
        T(sl, s.text, { x: X0, y: 1.25, w: s.photo ? 5.2 : 8.2, h: 1.5, fontFace: THEME.headFontFace, fontSize: (s.photo ? 46 : 60) * (s.text.length > 34 ? 0.72 : s.text.length > 24 ? 0.85 : 1), fit: 'shrink', italic: true, color: C.background2, valign: 'middle' });
        if (s.sub) oval(sl, X0, 3.05, 0.22, H.accent1, 'Dot');
        T(sl, s.sub, { x: X0 + 0.45, y: 2.95, w: s.photo ? 4.0 : 6.4, h: 1.2, fontSize: 20, color: C.accent3, valign: 'top' });
        break; }
      case 'question': {
        sl = dark();
        if (s.photo) { await photo(sl, s.photo, 5.5, 0, 4.5, 5.625); sl.addShape(pres.shapes.RECTANGLE, { x: 5.5, y: 0, w: 4.5, h: 5.625, fill: { color: H.dk1, transparency: 70 }, line: { color: H.dk1, transparency: 100 }, objectName: 'Photo shade' }); }
        else await ic(sl, s.icon || 'PiQuestionBold', '4F423A', 7.05, 0.3, 2.5);
        if (s.eyebrow) eyebrow(sl, s.eyebrow, X0, 1.1, s.photo ? 4.6 : 7, C.accent5);
        T(sl, s.text, { x: X0, y: 1.55, w: s.photo ? 4.6 : 6.3, h: 2.0, fontFace: THEME.headFontFace, fontSize: s.text.length > 45 ? 34 : 38, color: C.background2, valign: 'top', fit: 'shrink' });
        if (s.sub) T(sl, s.sub, { x: X0, y: 3.75, w: s.photo ? 4.6 : 6.8, h: 0.6, fontSize: s.photo ? 17 : 20, color: C.accent5, fit: 'shrink' });
        break; }
      case 'definition': {
        sl = light();
        T(sl, s.word, { x: X0, y: 0.85, w: 4.2, h: 0.8, fontFace: THEME.headFontFace, fontSize: 42, italic: true, color: C.accent1 });
        T(sl, s.text, { x: X0, y: 1.7, w: 4.0, h: 1.6, fontFace: THEME.headFontFace, fontSize: 25, color: C.text1, valign: 'top', fit: 'shrink' });
        if (s.sub) T(sl, s.sub, { x: X0, y: 3.45, w: 4.0, h: 1.1, fontSize: 16, color: C.accent4, valign: 'top', fit: 'shrink' });
        if (s.chart) {
          rect(sl, 4.9, 0.95, 4.5, 2.6, H.lt1, { line: H.accent3, shadow: true, name: 'Chart card' });
          sl.addChart(pres.charts.LINE, [
            { name: 'What the report shows', labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'], values: [100, 100, 99, 99, 98, 97] },
            { name: 'What is really happening', labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'], values: [100, 95, 89, 82, 74, 66] }],
            { x: 5.0, y: 1.0, w: 4.3, h: 2.5, chartColors: [H.accent4, H.accent1], lineSize: 3, lineDataSymbol: 'none', showLegend: true, legendPos: 'b', legendFontSize: 11, legendFontFace: '+mn-lt', legendColor: H.dk1,
              valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, catAxisLabelColor: H.accent4, catAxisLabelFontSize: 10, catAxisLabelFontFace: '+mn-lt', catAxisLineShow: false, valAxisMinVal: 50, valAxisMaxVal: 105,
              showTitle: true, title: s.chart, titleFontSize: 12, titleColor: H.dk1, titleFontFace: '+mn-lt' });
        } else {
          oval(sl, 5.3, 0.85, 2.9, H.accent6, 'Decor circle');
          await badge(sl, s.icon || 'PiLightbulbBold', 5.85, 1.4, 1.8, H.accent1);
        }
        break; }
      case 'contrast': {
        sl = light(s.title);
        rect(sl, X0, 1.4, 3.35, 3.25, H.lt1, { line: H.accent3, shadow: true, name: 'Card' });
        await badge(sl, s.left.icon || 'PiStackBold', X0 + 0.3, 1.65, 0.7, H.accent3, H.accent2);
        eyebrow(sl, s.left.head, X0 + 1.15, 1.83, 2.1, C.accent4);
        T(sl, s.left.items.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, breakLine: i < s.left.items.length - 1, paraSpaceAfter: 10 } })), { x: X0 + 0.3, y: 2.6, w: 2.85, h: 1.9, fontSize: 18, color: C.text1, valign: 'top', fit: 'shrink' });
        oval(sl, X0 + 3.42, 2.8, 0.46, H.accent1, 'Arrow circle'); await ic(sl, 'PiArrowRightBold', 'FFFFFF', X0 + 3.52, 2.9, 0.26);
        rect(sl, X0 + 3.95, 1.4, 3.35, 3.25, H.dk1, { name: 'Card dark' });
        await badge(sl, s.right.icon || 'PiScissorsBold', X0 + 4.25, 1.65, 0.7, H.accent1);
        eyebrow(sl, s.right.head, X0 + 5.1, 1.83, 2.1, C.accent5);
        T(sl, s.right.text, { x: X0 + 4.25, y: 2.6, w: 2.8, h: 1.9, fontFace: THEME.headFontFace, fontSize: 26, color: C.background2, valign: 'top', fit: 'shrink' });
        break; }
      case 'grid4': {
        sl = light(s.title);
        const fills = [H.accent1, H.dk1, H.accent2, H.accent4];
        for (let i = 0; i < 4; i++) {
          const [k, v, ico] = s.items[i]; const x = X0 + (i % 2) * 3.7, y = 1.35 + Math.floor(i / 2) * 1.72;
          rect(sl, x, y, 3.55, 1.55, ico === 'PiScissorsBold' ? H.dk1 : fills[i], { name: 'Tile' });
          if (s.big) T(sl, k, { x: x + 0.25, y: y + 0.1, w: 1.0, h: 1.35, fontFace: THEME.headFontFace, fontSize: 64, bold: true, color: C.background1, valign: 'middle' });
          else if (ico) await ic(sl, ico, 'FFFFFF', x + 0.3, y + 0.42, 0.72);
          T(sl, v, { x: x + 1.3, y: y + 0.15, w: 2.1, h: 1.25, fontFace: THEME.headFontFace, fontSize: 21, color: C.background1, valign: 'middle', fit: 'shrink' });
        }
        break; }
      case 'stat': {
        sl = light();
        oval(sl, 0.55, 0.85, 3.0, H.accent1, 'Stat circle');
        T(sl, s.value, { x: 0.55, y: 1.45, w: 3.0, h: 1.2, fontFace: THEME.headFontFace, fontSize: 80, color: C.background1, align: 'center', valign: 'middle' });
        T(sl, s.label.toUpperCase(), { x: 0.55, y: 2.6, w: 3.0, h: 0.35, fontSize: 13, bold: true, charSpacing: 3, color: C.background2, align: 'center' });
        for (let i = 0; i < s.items.length; i++) {
          const [t, ico] = s.items[i]; const x = 4.1 + (i % 2) * 1.95, y = 0.9 + Math.floor(i / 2) * 1.35;
          rect(sl, x, y, 1.8, 1.2, H.lt1, { line: H.accent3, shadow: true, name: 'Tile' });
          await ic(sl, ico, H.accent1, x + 0.65, y + 0.15, 0.5);
          T(sl, t, { x: x + 0.1, y: y + 0.7, w: 1.6, h: 0.42, fontSize: 13, bold: true, color: C.text1, align: 'center', valign: 'top', fit: 'shrink' });
        }
        T(sl, s.note, { x: 0.55, y: 4.05, w: 6.9, h: 0.5, fontSize: 19, italic: true, color: C.accent2, valign: 'middle' });
        break; }
      case 'steps': { // horizontal process
        sl = light(s.title);
        const n = s.items.length, step = CW / n, d = 0.95, top = s.tool ? 1.45 : 1.7;
        sl.addShape(pres.shapes.LINE, { x: X0 + step / 2, y: top + d / 2, w: step * (n - 1), h: 0, line: { color: H.accent5, width: 2, dashType: 'dash' }, objectName: 'Connector' });
        for (let i = 0; i < n; i++) {
          const [k, v, ico] = s.items[i]; const cx = X0 + step * i + step / 2;
          await badge(sl, ico || 'PiCheckBold', cx - d / 2, top, d, i === n - 1 ? H.dk1 : H.accent1);
          oval(sl, cx + d / 2 - 0.3, top - 0.08, 0.34, H.lt1, 'Number'); T(sl, String(i + 1), { x: cx + d / 2 - 0.3, y: top - 0.08, w: 0.34, h: 0.34, fontSize: 12, bold: true, color: C.accent2, align: 'center', valign: 'middle' });
          T(sl, k, { x: cx - step / 2 + 0.08, y: top + d + 0.18, w: step - 0.16, h: 0.45, fontFace: THEME.headFontFace, fontSize: 19, bold: true, color: C.accent2, align: 'center', valign: 'top', fit: 'shrink' });
          T(sl, v, { x: cx - step / 2 + 0.12, y: top + d + 0.62, w: step - 0.24, h: 1.05, fontSize: 15, color: C.text1, align: 'center', valign: 'top', fit: 'shrink' });
        }
        if (s.tool) { rect(sl, X0, 4.25, CW, 0.6, H.accent6, { name: 'Callout' }); T(sl, s.tool, { x: X0 + 0.25, y: 4.25, w: CW - 0.5, h: 0.6, fontSize: 16, bold: true, italic: true, color: C.accent2, valign: 'middle', fit: 'shrink' }); }
        break; }
      case 'signs': {
        sl = light(s.title);
        const n = s.items.length, h = 1.0, cw = s.photo ? 5.0 : CW;
        if (s.photo) await photo(sl, s.photo, 5.85, 1.35, 3.55, 2.15);
        for (let i = 0; i < n; i++) {
          const [t, ico] = Array.isArray(s.items[i]) ? s.items[i] : [s.items[i]]; const y = 1.35 + i * (h + 0.17);
          rect(sl, X0, y, cw, h, H.lt1, { line: H.accent3, shadow: true, name: 'Card' });
          if (s.numbered) { oval(sl, X0 + 0.2, y + 0.17, 0.66, H.accent1, 'Number'); T(sl, String(i + 1), { x: X0 + 0.2, y: y + 0.17, w: 0.66, h: 0.66, fontFace: THEME.headFontFace, fontSize: 24, bold: true, color: C.background1, align: 'center', valign: 'middle' }); }
          else await badge(sl, ico || 'PiWarningBold', X0 + 0.2, y + 0.17, 0.66);
          T(sl, t, { x: X0 + 1.1, y, w: cw - 1.3, h, fontSize: s.photo ? 17 : 19, color: C.text1, valign: 'middle', fit: 'shrink' });
        }
        break; }
      case 'choice': {
        sl = light(s.title);
        await badge(sl, 'PiArrowsSplitBold', X0 + 3.27, 2.4, 0.76, H.accent3, H.accent2);
        const icA = s.pick === 'none' ? 'PiUserCircleBold' : s.pick === 'b' ? 'PiXCircleBold' : 'PiCheckCircleBold', icB = s.pick === 'none' ? 'PiUserCircleBold' : s.pick === 'b' ? 'PiCheckCircleBold' : 'PiXCircleBold';
        for (const [i, key, [h1, h2], ico] of [[0, 'a', s.a, icA], [1, 'b', s.b, icB]]) {
          const x = X0 + i * 4.1, on = key === s.pick;
          rect(sl, x, 1.35, 3.2, 3.3, on ? H.dk1 : H.lt1, { line: on ? H.dk1 : H.accent3, shadow: !on, name: 'Option' });
          await badge(sl, ico, x + 0.3, 1.6, 0.75, on ? H.accent1 : H.accent3, on ? 'FFFFFF' : H.accent2);
          eyebrow(sl, s.labels ? s.labels[i] : (on ? 'Recommended' : 'Option ' + (i + 1)), x + 1.2, 1.75, 1.9, on ? C.accent5 : C.accent4);
          T(sl, h1, { x: x + 0.3, y: 2.55, w: 2.65, h: 0.95, fontFace: THEME.headFontFace, fontSize: 27, color: on ? C.background2 : C.text1, valign: 'top', fit: 'shrink' });
          T(sl, h2, { x: x + 0.3, y: 3.55, w: 2.65, h: 0.8, fontSize: 18, color: on ? C.accent3 : C.accent4, valign: 'top' });
        }
        break; }
      case 'script': {
        sl = light(s.title);
        sl.addShape(pres.shapes.ROUNDED_RECTANGULAR_CALLOUT, { x: X0 + 0.9, y: 1.3, w: CW - 0.9, h: 2.6, fill: { color: H.lt1 }, line: { color: H.accent3, width: 1 }, shadow: { type: 'outer', color: '3B302A', opacity: 0.12, blur: 8, offset: 3, angle: 90 }, objectName: 'Speech bubble' });
        await badge(sl, s.icon || 'PiChatCircleTextBold', X0, 3.55, 0.8);
        T(sl, s.text, { x: X0 + 1.2, y: 1.45, w: CW - 1.5, h: 2.3, fontFace: THEME.headFontFace, fontSize: 19, italic: true, color: C.text1, valign: 'middle', fit: 'shrink', lineSpacingMultiple: 1.12 });
        if (s.sub) T(sl, s.sub, { x: X0 + 1.0, y: 4.2, w: CW - 1.0, h: 0.5, fontSize: 17, bold: true, color: C.accent1, valign: 'middle' });
        break; }
      case 'cards3': {
        sl = light(s.title);
        const fills = [H.accent1, H.accent2, H.dk1];
        for (let i = 0; i < 3; i++) {
          const [k, v, ico] = s.items[i]; const x = X0 + i * 2.5, w = 2.3;
          rect(sl, x, 1.35, w, 3.0, H.lt1, { line: H.accent3, shadow: true, name: 'Card' });
          rect(sl, x, 1.35, w, 1.05, fills[i], { name: 'Card head' });
          rect(sl, x, 2.0, w, 0.4, fills[i], { round: false, name: 'Card head base' });
          await ic(sl, ico, 'FFFFFF', x + 0.25, 1.55, 0.62);
          T(sl, String(i + 1), { x: x + w - 0.7, y: 1.5, w: 0.5, h: 0.6, fontFace: THEME.headFontFace, fontSize: 30, bold: true, color: C.background2, align: 'right' });
          T(sl, k, { x: x + 0.22, y: 2.55, w: w - 0.4, h: 0.7, fontFace: THEME.headFontFace, fontSize: 19, bold: true, color: C.accent2, valign: 'top', fit: 'shrink' });
          T(sl, v, { x: x + 0.22, y: 3.3, w: w - 0.4, h: 0.95, fontSize: 15, color: C.text1, valign: 'top', fit: 'shrink' });
        }
        if (s.note) T(sl, s.note, { x: X0, y: 4.5, w: CW, h: 0.45, fontSize: 15, italic: true, color: C.accent4, valign: 'middle' });
        break; }
      case 'board': {
        sl = light(s.title);
        const n = s.cols.length, gap = 0.12, w = (CW - gap * (n - 1)) / n, ics = ['PiShieldCheckBold', 'PiPlayCircleBold', 'PiPauseCircleBold', 'PiStopCircleBold', 'PiHandHeartBold'];
        const notes = [[H.accent6, 'F6E7D3'], [H.accent6, 'EBDCCB', H.accent6], ['F6E7D3'], [H.accent6, 'EBDCCB'], ['5A4A40', '6A584C', '5A4A40']];
        for (let i = 0; i < n; i++) {
          const x = X0 + i * (w + gap), last = i === n - 1;
          rect(sl, x, 1.3, w, 2.85, last ? H.dk1 : H.lt1, { line: last ? H.dk1 : H.accent3, shadow: !last, r: 0.06, name: 'Column' });
          await ic(sl, ics[i], last ? H.accent5 : H.accent1, x + w / 2 - 0.22, 1.45, 0.44);
          T(sl, s.cols[i], { x: x + 0.08, y: 1.95, w: w - 0.16, h: 0.6, fontFace: THEME.headFontFace, fontSize: 15, bold: true, color: last ? C.accent5 : C.accent2, align: 'center', valign: 'top', fit: 'shrink' });
          notes[i].forEach((c, r) => rect(sl, x + 0.14, 2.65 + r * 0.45, w - 0.28, 0.36, c, { r: 0.04, name: 'Sticky note' }));
        }
        if (s.note) { rect(sl, X0, 4.3, CW, 0.55, H.accent6, { name: 'Callout' }); T(sl, s.note, { x: X0 + 0.25, y: 4.3, w: CW - 0.5, h: 0.55, fontSize: 16, bold: true, color: C.accent2, valign: 'middle' }); }
        break; }
      case 'close': {
        sl = dark();
        if (s.me) { // course finale: Dr. K's photo
          const pw = 2.75, ph = pw * 1.25;
          sl.addImage({ data: await photoFile(KAREN, pw, ph), x: 6.45, y: 0.45, w: pw, h: ph, altText: 'Dr. Karen Hamilton' });
          gold(sl, 5.55, 0.5, 1.25);
        } else {
          oval(sl, 6.1, -1.1, 4.6, '4A3D35', 'Decor circle');
          gold(sl, 6.7, 0.2, 2.6);
        }
        sl.addImage({ path: LOGO_LIGHT, x: X0, y: 0.6, w: 2.4, h: 0.56 });
        T(sl, [{ text: 'Cut the crap.', options: { breakLine: true } }, { text: 'Keep the care.', options: { breakLine: true } }, { text: 'Do the work.', options: { color: C.accent5 } }],
          { x: X0, y: 1.55, w: 6, h: 2.5, fontFace: THEME.headFontFace, fontSize: 44, italic: true, color: C.background2, valign: 'middle', paraSpaceAfter: 4 });
        T(sl, 'Dr. Karen Hamilton, DSL', { x: X0, y: 4.2, w: 6, h: 0.4, fontSize: 17, color: C.accent3 });
        break; }
      default: throw new Error('Unknown slide type ' + s.t);
    }
    const firstSentence = (p) => { const m = p.match(/^.*?[.!?]["”’]?(\s|$)/); return m ? m[0].trim() : p; };
    sl.addNotes(s.n.map(x => { const i = parseInt(x, 10), p = tx.paras[i], f = firstSentence(p);
      return typeof x === 'string' ? (x.endsWith('a') ? f : p.slice(f.length).trim()) : p; }).join('\n\n'));
  }
  const out = path.join(outDir, video.file + '.pptx');
  await pres.writeFile({ fileName: out }); await applyTheme(out, THEME); return out;
}
(async () => { for (const v of spec.videos) console.log(await build(v));
  fs.writeFileSync(path.join(outDir, 'Photo credits.txt'), 'Photos from Unsplash (free to use under the Unsplash License; credit not required).\n\n' + [...new Set(credits)].join('\n') + '\n'); })().catch(e => { console.error(e); process.exit(1); });
