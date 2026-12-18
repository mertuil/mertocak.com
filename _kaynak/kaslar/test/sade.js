const { chromium } = require('playwright');
const { KOK } = require('./ortak');
const path = require('path');
const AXE = require('./ortak').AXE;
(async () => {
  const t = await chromium.launch(); const s = await t.newPage({ viewport: { width: 390, height: 800 } }); const h = [];
  s.on('pageerror', e => h.push(e.message)); s.on('console', m => { if (m.type() === 'error') h.push(m.text()); });
  await s.goto(KOK + 'araclar/kaslar/?sinama=1', { waitUntil: 'networkidle' });
  await s.addScriptTag({ path: AXE });
  await s.focus('#sade-btn'); await s.keyboard.press('Enter');
  const a = await s.evaluate(async () => ({ harita: document.getElementById('harita-kutu').hidden, sayilar: document.getElementById('sayilar').hidden, metin: document.getElementById('sade-btn').textContent, basili: document.getElementById('sade-btn').getAttribute('aria-pressed'), odak: document.activeElement.id, depo: JSON.parse(localStorage.getItem('kas-ogrenme:v1')).sade, axe: (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map(v => v.id) }));
  await s.reload({ waitUntil: 'networkidle' });
  const b = await s.evaluate(() => ({ harita: document.getElementById('harita-kutu').hidden, metin: document.getElementById('sade-btn').textContent }));
  await s.click('#sade-btn');
  const c = await s.evaluate(() => ({ harita: document.getElementById('harita-kutu').hidden, bolge: document.querySelectorAll('#harita .bolge').length }));
  const ok = a.harita && a.sayilar && a.basili === 'true' && a.odak === 'sade-btn' && a.depo === true && a.axe.length === 0 && b.harita && !c.harita && c.bolge === 9 && h.length === 0;
  console.log((ok ? '✓' : '✗') + ' göstergeleri gizle: kalıcı, klavyeyle, axe temiz · ' + JSON.stringify({ a, b, c, h }));
  await t.close();
})();
