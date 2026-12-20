// tax 參觀統計 API：真實 GA4 Data API（sessions），屬性預設 570983306（G-2SRR55SF23）。
// 需設定 secret GA4_SERVICE_ACCOUNT_JSON；無密鑰/無資料回傳 null，前端顯示 —。
const DEFAULT_PROPERTY_ID = '570983306';
const EMPTY = { today: null, yesterday: null, month: null, total: null, last7: [], updatedAt: null };
const CORS = { 'access-control-allow-origin': 'https://tax.service5c.com.tw', 'access-control-allow-methods': 'GET, OPTIONS', vary: 'Origin' };
function json(body, cache = 'no-store') { return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache, ...CORS } }); }
function b64url(input) { const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input); let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function accessToken(sa) {
const now = Math.floor(Date.now() / 1000);
const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
const claim = b64url(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/analytics.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
const pem = String(sa.private_key || '').replace(/-----BEGIN PRIVATE KEY-----/, '').replace(/-----END PRIVATE KEY-----/, '').replace(/\s+/g, '');
const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
const key = await crypto.subtle.importKey('pkcs8', der.buffer, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(header + '.' + claim));
const jwt = header + '.' + claim + '.' + b64url(sig);
const res = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + encodeURIComponent(jwt) });
if (!res.ok) throw new Error('oauth ' + res.status);
return (await res.json()).access_token;
}
function taipeiDate(offsetDays = 0) { return new Date(Date.now() + 8 * 60 * 60 * 1000 + offsetDays * 86400000).toISOString().slice(0, 10); }
function report(startDate, endDate, withDate = false) { const r = { dateRanges: [{ startDate, endDate }], metrics: [{ name: 'sessions' }] }; if (withDate) { r.dimensions = [{ name: 'date' }]; r.orderBys = [{ dimension: { dimensionName: 'date' } }]; } return r; }
function totalOf(rep) { const rows = rep && rep.rows; if (!rows || !rows.length) return 0; return rows.reduce((sum, row) => sum + Number((row.metricValues && row.metricValues[0] && row.metricValues[0].value) || 0), 0); }
export default {
async fetch(request, env) {
if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
const propertyId = String(env.GA4_PROPERTY_ID || DEFAULT_PROPERTY_ID).trim();
if (!env.GA4_SERVICE_ACCOUNT_JSON) return json(EMPTY);
let sa; try { sa = JSON.parse(env.GA4_SERVICE_ACCOUNT_JSON); } catch { return json(EMPTY); }
try {
const token = await accessToken(sa);
const today = taipeiDate(0); const yesterday = taipeiDate(-1); const monthStart = today.slice(0, 8) + '01'; const last7Start = taipeiDate(-6);
const res = await fetch('https://analyticsdata.googleapis.com/v1beta/properties/' + propertyId + ':batchRunReports', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify({ requests: [report(today, today), report(yesterday, yesterday), report(monthStart, today), report('2020-01-01', today), report(last7Start, today, true)] }) });
if (!res.ok) return json(EMPTY);
const reports = (await res.json()).reports || [];
const byDate = {}; ((reports[4] && reports[4].rows) || []).forEach((row) => { const d = row.dimensionValues[0].value; byDate[d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6,8)] = Number(row.metricValues[0].value || 0); });
const last7 = []; for (let i = -6; i <= 0; i++) { const date = taipeiDate(i); last7.push({ date, value: byDate[date] || 0 }); }
return json({ today: totalOf(reports[0]), yesterday: totalOf(reports[1]), month: totalOf(reports[2]), total: totalOf(reports[3]), last7, updatedAt: new Date().toISOString() }, 'public, max-age=300');
} catch { return json(EMPTY); }
}
};
