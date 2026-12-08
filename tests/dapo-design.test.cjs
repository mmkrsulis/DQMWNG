const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs');
const css = fs.existsSync('assets/dapo-design.css') ? fs.readFileSync('assets/dapo-design.css', 'utf8') : '';
const html = fs.readFileSync('index.html', 'utf8');
const opening = fs.readFileSync('assets/opening-slide.css', 'utf8');

test('dapo design tokens and stylesheet are wired last', () => {
  assert.ok(css.includes('html[data-theme=light]'), 'light token block missing');
  assert.ok(css.includes('html[data-theme=dark]'), 'dark token block missing');
  for (const token of ['--page: #f2f9fd', '--ink: #0b2041', '--teal: #1c4f8d', '--solid: #1c4f8d', '--radius: 12px'])
    assert.ok(css.includes(token), `token ${token} missing`);
  assert.ok(css.includes('#7945d3'), 'dapo gradient endpoint purple missing');
  const at = html.indexOf('assets/dapo-design.css');
  assert.ok(at > 0, 'stylesheet not linked in index.html');
  assert.ok(at > html.indexOf('assets/flat.css'), 'must load after flat.css');
  assert.ok(at > html.indexOf('assets/opening-slide.css'), 'must load after opening-slide.css');
  assert.ok(!html.includes('assets/warm-editorial.css'), 'warm-editorial stylesheet still linked');
  assert.ok(html.includes('fonts.googleapis.com/css2?family=Inter'), 'Inter webfont not linked');
});

test('dapo radius (12px) and pill override flat.css 2px', () => {
  assert.ok(/border-radius:\s*12px\s*!important/.test(css), 'radius 12px override missing');
  assert.ok(/border-radius:\s*999px\s*!important/.test(css), 'pill radius missing');
  const at = html.indexOf('assets/dapo-design.css');
  assert.ok(at > html.indexOf('assets/flat.css'), 'radius overrides must load after flat.css');
});

test('soft shadows are enabled on cards, popovers and primary button', () => {
  assert.ok(/box-shadow:\s*0 4px 14px rgba\(11, 32, 65, 0\.08\) !important/.test(css), 'card shadow-sm missing');
  assert.ok(/box-shadow:\s*0 20px 45px -12px/.test(css), 'popover shadow-xl missing');
  assert.ok(/box-shadow:\s*0 4px 14px rgba\(32, 109, 203, 0\.35\) !important/.test(css), 'primary button glow missing');
  assert.ok(/linear-gradient\(135deg, #206dcb, #7945d3\)/.test(css), 'dapo primary gradient missing');
});

test('opening slide uses the dapo hero blue with white mesh overlay', () => {
  const openingRule = css.split('.slide.opening-slide:not(#flat) {')[1] || '';
  assert.ok(openingRule.includes('linear-gradient(135deg, #0d2854 0%, #1c4f8d 50%, #4987c5 100%)'), 'dapo hero base gradient missing');
  assert.ok(openingRule.includes('data:image/svg+xml'), 'white mesh SVG layer missing');
  assert.ok(openingRule.includes('mask'), 'mesh radial fade mask missing');
  assert.ok(/opening-slide:not\(#flat\) \.hero h1 \{\s*color: #ffffff !important/.test(css), 'hero title must turn white on blue');
  assert.ok(/opening-slide:not\(#flat\) \.hero p \{\s*color: rgba\(255, 255, 255, 0\.84\) !important/.test(css), 'hero paragraph must turn light on blue');
  assert.ok(css.includes('.slide.opening-slide:not(#flat)'), 'must use :not(#flat) to beat flat.css background reset');
});

test('opening slide stays token-based (no hardcoded colors)', () => {
  assert.ok(!/\.kpi-number[^}]*linear-gradient/.test(opening), 'gradient KPI text still present');
  const hex = opening.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  assert.equal(hex.length, 0, `hardcoded colors found: ${hex.join(' ')}`);
});
