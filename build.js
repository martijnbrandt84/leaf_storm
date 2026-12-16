// Builds index.html from src/: inlines style.css and joins src/js/*.js (in name order)
// into the single module script. No dependencies: run `node build.js`.
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, 'src');
const jsDir = path.join(src, 'js');
const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).sort();
const js = files.map(f => fs.readFileSync(path.join(jsDir, f), 'utf8')).join('').replace(/\n$/, '');
const css = fs.readFileSync(path.join(src, 'style.css'), 'utf8').replace(/\n$/, '');
const tpl = fs.readFileSync(path.join(src, 'index.html'), 'utf8');

for (const mark of ['<!-- @style -->', '<!-- @script -->'])
  if (!tpl.includes(mark)) throw new Error('src/index.html is missing ' + mark);

const out = tpl.replace('<!-- @style -->', () => css).replace('<!-- @script -->', () => js);
fs.writeFileSync(path.join(__dirname, 'index.html'), out);
console.log(`index.html built from ${files.length} scripts (${(out.length / 1024).toFixed(0)} KB)`);
