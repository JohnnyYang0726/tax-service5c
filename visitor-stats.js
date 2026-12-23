// 參觀統計卡：讀取 GA4 真實彙總 API；無資料時顯示 —，不顯示假數字。
(() => {
'use strict';
if (document.getElementById('visitor-stats-card')) return;
const api = (document.currentScript && document.currentScript.dataset.api) || '/api/visitor-stats';
const style = document.createElement('style');
style.textContent = '.visitor-stats{max-width:1080px;margin:24px auto;padding:0 16px}.visitor-stats-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:20px;box-shadow:0 1px 3px rgba(15,23,42,.06)}.visitor-stats-card h2{margin:0 0 4px;font-size:1.15rem}.visitor-stats-note{margin:0 0 16px;color:#64748b;font-size:.9rem}.visitor-stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.visitor-stats-item{background:#f8fafc;border-radius:12px;padding:14px;text-align:center}.visitor-stats-item b{display:block;font-size:1.6rem;line-height:1.2}.visitor-stats-item span{color:#64748b;font-size:.9rem}.visitor-stats-bars{display:flex;align-items:flex-end;gap:8px;height:72px;margin-top:16px}.visitor-stats-bar{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}.visitor-stats-bar i{display:block;width:100%;max-width:36px;background:#2563eb;border-radius:6px 6px 0 0;min-height:2px}.visitor-stats-bar span{color:#64748b;font-size:.75rem}@media(max-width:640px){.visitor-stats-grid{grid-template-columns:repeat(2,1fr)}}';
document.head.appendChild(style);
const section = document.createElement('section');
section.className = 'visitor-stats';
section.id = 'visitor-stats-card';
section.setAttribute('aria-label', '參觀統計');
section.innerHTML = '<div class="visitor-stats-card"><h2>參觀統計</h2><p class="visitor-stats-note">Google Analytics 彙總（參觀人次）</p><div class="visitor-stats-grid">' + [['today','今日'],['yesterday','昨日'],['month','本月'],['total','累計']].map(([k,label]) => '<div class="visitor-stats-item"><b data-visitor="' + k + '">—</b><span>' + label + '</span></div>').join('') + '</div><div class="visitor-stats-bars" data-visitor-bars aria-label="近 7 日參觀趨勢"></div><p class="visitor-stats-note" data-visitor-note style="margin:12px 0 0"></p></div>';
const footer = document.querySelector('footer');
if (footer && footer.parentNode) footer.parentNode.insertBefore(section, footer); else document.body.appendChild(section);
const fmt = (v) => (typeof v === 'number' && Number.isFinite(v)) ? v.toLocaleString('zh-TW') : '—';
fetch(api, { headers: { accept: 'application/json' } }).then((r) => { if (!r.ok) throw new Error('stats unavailable'); return r.json(); }).then((d) => {
['today','yesterday','month','total'].forEach((k) => { const el = section.querySelector('[data-visitor="' + k + '"]'); if (el) el.textContent = fmt(d ? d[k] : null); });
const bars = section.querySelector('[data-visitor-bars]');
const days = d && Array.isArray(d.last7) ? d.last7 : [];
if (bars && days.length) { const max = Math.max(1, ...days.map((x) => x.value || 0)); bars.innerHTML = days.map((x) => '<div class="visitor-stats-bar" title="' + x.date + '：' + fmt(x.value) + '"><i style="height:' + Math.max(3, Math.round(((x.value || 0) / max) * 48)) + 'px"></i><span>' + String(x.date).slice(5).replace('-','/') + '</span></div>').join(''); }
const note = section.querySelector('[data-visitor-note]');
if (note) note.textContent = d && d.updatedAt ? '更新時間：' + new Date(d.updatedAt).toLocaleString('zh-TW') : '目前尚無可顯示的統計資料。';
}).catch(() => { const note = section.querySelector('[data-visitor-note]'); if (note) note.textContent = '目前尚無可顯示的統計資料。'; });
})();
// 南部資訊通單列整合識別（專屬 class，不改全域樣式）
(() => {
  if (document.querySelector('.nbIdentity')) return;
  if (document.body && document.body.textContent.includes('南部資訊通')) return;
  const h1 = [...document.querySelectorAll('h1')].find((e) => e.textContent.includes('公司稅務與勞健保試算'));
  if (!h1 || !h1.parentNode) return;
  const style = document.createElement('style');
  style.textContent = '.nbIdentity{display:inline-flex;align-items:center;gap:10px;min-width:0}.nbParent{font-size:15px;font-weight:700;letter-spacing:.06em;color:#3d6b8f;text-decoration:none;white-space:nowrap}.nbDivider{width:1px;height:20px;background:#cfdbe6;flex:none}.nbIdentity h1{margin:0}@media(max-width:640px){.nbParent{font-size:13px}.nbIdentity{gap:7px}}';
  document.head.appendChild(style);
  let start = h1;
  const prev = h1.previousElementSibling;
  if (prev && (prev.tagName === 'svg' || prev.querySelector('svg'))) start = prev;
  const wrap = document.createElement('span');
  wrap.className = 'nbIdentity';
  start.parentNode.insertBefore(wrap, start);
  const a = document.createElement('a');
  a.className = 'nbParent';
  a.href = 'https://info.service5c.com.tw/brand/';
  a.textContent = '南部資訊通';
  const d = document.createElement('span');
  d.className = 'nbDivider';
  d.setAttribute('aria-hidden', 'true');
  wrap.append(a, d, start);
  if (start !== h1) wrap.append(h1);
})();
