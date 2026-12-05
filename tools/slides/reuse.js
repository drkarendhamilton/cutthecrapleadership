// Reuse a flagship video's slide plan (same script) under a new file name, module label and eyebrow.
const all = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'].flatMap(m => require('./spec_' + m + '.js').videos);
module.exports = (file, module, lesson, fromFile, eyebrow) => {
  const v = all.find(x => x.file === fromFile); if (!v) throw new Error('reuse: ' + fromFile);
  const slides = JSON.parse(JSON.stringify(v.slides)); if (eyebrow) slides[0].eyebrow = eyebrow;
  return { file, module, lesson, slides };
};
// Standard ending for a course close: "go further", certificate, then the close slide with Dr. K's photo.
module.exports.courseEnd = (start, further = true) => [
  ...(further ? [{ t: 'statement', text: 'Go further with The Art of Leading with Clarity.', sub: 'All eight chapters of the book.', icon: 'PiBookOpenBold', photo: 'journal_window' }] : []),
  { t: 'statement', text: 'Your certificate is waiting.', sub: 'Claim it, share it, and then go do the work.', icon: 'PiCertificateBold' },
  { t: 'close', me: true }].map((s, i) => Object.assign(s, { n: [start + i] }));
