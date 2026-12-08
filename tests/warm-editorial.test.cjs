const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.existsSync('assets/warm-editorial.css')?fs.readFileSync('assets/warm-editorial.css','utf8'):'';
const html=fs.readFileSync('index.html','utf8');
const opening=fs.readFileSync('assets/opening-slide.css','utf8');

test('warm editorial tokens and stylesheet are wired last',()=>{
  assert.ok(css.includes('html[data-theme=light]'),'light token block missing');
  assert.ok(css.includes('html[data-theme=dark]'),'dark token block missing');
  for(const token of ['--page: #F4EFE4','--ink: #16283B','--rust: #B44E2E','--gold: #E9B44C'])
    assert.ok(css.includes(token),`token ${token} missing`);
  assert.ok(/--teal:\s*var\(--rust\)/.test(css),'teal alias missing');
  assert.ok(/--blue:\s*var\(--gold\)/.test(css),'blue alias missing');
  const at=html.indexOf('assets/warm-editorial.css');
  assert.ok(at>0,'stylesheet not linked in index.html');
  assert.ok(at>html.indexOf('assets/flat.css'),'must load after flat.css');
  assert.ok(at>html.indexOf('assets/opening-slide.css'),'must load after opening-slide.css');
});

test('opening slide has no gradient KPI text and no hardcoded cool colors',()=>{
  assert.ok(!/\.kpi-number[^}]*linear-gradient/.test(opening),'gradient KPI text still present');
  for(const hex of ['#0d746e','#96b8ce','#f4f9fc','#4ce7c8','#3f7688','#ffffff'])
    assert.ok(!opening.includes(hex),`cool/hardcoded color ${hex} still present`);
});

test('soft shadows are disabled; only solid offset survives',()=>{
  assert.ok(/box-shadow:\s*none\s*!important/.test(css),'global shadow reset missing');
  for(const line of css.split('\n')){
    const m=line.match(/box-shadow:\s*([^;]+);/);
    if(m && line.includes('!important'))
      assert.ok(!/\d+px\s+\d+px\s+\d+px/.test(m[1]),`soft shadow found: ${line}`);
  }
});
