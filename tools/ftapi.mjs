#!/usr/bin/env node
// Feld-Tracker Schnittstelle (Kommandozeile) – legt Kunden, Maschinen, Mitarbeiter und Aufträge direkt in der Datenbank an.
// Braucht Node.js 18+ und ein Konto mit der Rolle "Kolonnenführer / Admin".
//
//   FT_EMAIL=chef@firma.de FT_PASSWORD=... FT_TEAM=<Team-ID> node tools/ftapi.mjs <befehl> [--option wert ...]
//
// Die Team-ID steht im Einladungs-Link hinter "#fb=". Hilfe: node tools/ftapi.mjs hilfe
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HELP = `Befehle:
  kunden | maschinen | auftraege | mitarbeiter | flaechen     Liste ausgeben (JSON, ohne weitere Angaben)
  kunde       --name "Hof Meyer" [--ansprechpartner ".."] [--adresse ".."] [--tel ".."] [--tel2 ".."] [--email ".."] [--notiz ".."]
              (gibt es den Kunden schon, werden nur die genannten Angaben ergänzt/geändert)
  maschine    --name "Fendt 724" [--kategorie Traktor|LKW|Anbaugerät|Anhänger|..] [--vermieter ".."] (mit Vermieter = Mietmaschine)
  mitarbeiter --name "Ben" --email ben@firma.de [--rolle fahrer|dispo|leiter]
              (legt das Konto an und schickt eine E-Mail, mit der er sein Passwort selbst setzt)
  rolle       --email ben@firma.de --rolle fahrer|dispo|leiter|neu
  auftrag     --name "Mähen" --kunde "Hof Meyer" [--datum 2026-12-20] [--team "Ben,Carl"]
              --maschinen "Fendt 724,Streuer" (bis zu 3) oder --ohne-maschine ja
              [--taetigkeit "Räumen,Streuen"] [--flaechen "Am Bach,Dreieck"] [--verantwortlich "Anna"] [--notiz ".."]
  import      datei.json   (Liste: [{"typ":"kunde","name":..}, {"typ":"auftrag",..}, ...])
Umgebung: FT_EMAIL, FT_PASSWORD, FT_TEAM, optional FT_CONFIG (Pfad zu firebase-config.js)`;

class Stop extends Error {}
const die = m => { throw new Stop(m) };
process.on('uncaughtException', e => { console.error('Fehler: ' + e.message); process.exit(1) });
const args = process.argv.slice(2), cmd = args[0];
if (!cmd || /^(hilfe|help|-h|--help)$/.test(cmd)) { console.log(HELP); process.exit(0) }
const opt = {}; for (let i = 1; i < args.length; i++) if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[i + 1] ?? '', i++; else opt._ = args[i];

const cfgPath = process.env.FT_CONFIG || fileURLToPath(new URL('../firebase-config.js', import.meta.url));
const ctx = { window: {} }; vm.runInNewContext(readFileSync(cfgPath, 'utf8'), ctx);
const CFG = ctx.window.FT_FIREBASE || die('firebase-config.js enthält noch keine Firebase-Daten (siehe FIREBASE.md).');
const TEAM = process.env.FT_TEAM || die('FT_TEAM fehlt (Team-ID aus dem Einladungs-Link hinter "#fb=").');
const EMU = CFG.emulator;
const AUTH = EMU ? `http://${EMU.auth}/identitytoolkit.googleapis.com/v1` : 'https://identitytoolkit.googleapis.com/v1';
const DB = `${EMU ? `http://${EMU.firestore}` : 'https://firestore.googleapis.com'}/v1/projects/${CFG.projectId}/databases/(default)/documents`;
const rid = (n = 12) => Array.from(randomBytes(n), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');

async function call(url, method, body, token) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || r.status + ' ' + r.statusText);
  return j;
}
const authCall = (path, body) => call(`${AUTH}/${path}?key=${CFG.apiKey}`, 'POST', body);

// Firestore-Werte <-> JS
const enc = v => v === null || v === undefined ? { nullValue: null } : typeof v === 'boolean' ? { booleanValue: v } : Number.isInteger(v) ? { integerValue: String(v) } : typeof v === 'number' ? { doubleValue: v } : { stringValue: String(v) };
const decv = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : null;
const fields = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)])) });
const plain = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, decv(v)]));

let me, token;
async function login() {
  const e = process.env.FT_EMAIL, p = process.env.FT_PASSWORD;
  if (!e || !p) die('FT_EMAIL und FT_PASSWORD fehlen (Konto mit Rolle Kolonnenführer/Admin).');
  const r = await authCall('accounts:signInWithPassword', { email: e, password: p, returnSecureToken: true }).catch(x => die('Anmeldung fehlgeschlagen: ' + x.message));
  token = r.idToken;
  const m = plain(await call(`${DB}/teams/${TEAM}/members/${r.localId}`, 'GET', null, token).catch(() => die('Du bist kein Mitglied dieses Teams.')));
  if (m.role !== 'leiter') die('Dieses Konto hat nicht die Rolle Kolonnenführer/Admin.');
  me = { id: r.localId, name: m.name || e };
}
async function list(colName) {
  const out = []; let page = '';
  do {
    const r = await call(`${DB}/teams/${TEAM}/${colName}?pageSize=300${page ? '&pageToken=' + page : ''}`, 'GET', null, token);
    for (const d of r.documents || []) out.push({ _id: d.name.split('/').pop(), ...plain(d) });
    page = r.nextPageToken || '';
  } while (page);
  return out;
}
async function objs(type) {
  const latest = {};
  for (const x of await list('objs')) { if (type && x.type !== type) continue; const o = JSON.parse(x.d); o.byId = x.byId; latest[o.id] = o }
  return Object.values(latest).filter(o => !o.deleted);
}
async function putObj(o) {
  o = { ...o, by: me.name, byId: me.id, t: Date.now() };
  await call(`${DB}/teams/${TEAM}/objs/${encodeURIComponent(o.id)}`, 'PATCH', fields({ d: JSON.stringify(o), type: o.type, kk: ['job', 'area', 'point'].includes(o.type) && !o.deleted ? String(o.kunde || '').trim().toLowerCase() : '', byId: me.id, t: o.t, del: !!o.deleted }), token);
  return o;
}
const need = (o, k, what) => (o[k] && String(o[k]).trim()) || die(`--${k} fehlt (${what}).`);
const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

async function kunde(o) {
  const name = need(o, 'name', 'Name des Kunden');
  const old = (await objs('kunde')).find(k => same(k.name, name));
  const k = await putObj({ ...(old || { id: rid(), type: 'kunde' }), name, person: o.ansprechpartner ?? old?.person ?? '', adresse: o.adresse ?? old?.adresse ?? '', tel: o.tel ?? old?.tel ?? '', tel2: o.tel2 ?? old?.tel2 ?? '', email: o.email ?? old?.email ?? '', note: o.notiz ?? old?.note ?? '' });
  return { ok: true, aktion: old ? 'aktualisiert' : 'angelegt', kunde: k.name, id: k.id };
}
async function maschine(o) {
  const name = need(o, 'name', 'Name der Maschine');
  const old = (await objs('machine')).find(m => same(m.name, name));
  const miet = { ...(o.vermieter ? { miet: true, vermieter: String(o.vermieter).trim() } : {}), ...(o.kategorie ? { kat: String(o.kategorie).trim() } : {}) };
  if (old) { if ((miet.miet && old.vermieter !== miet.vermieter) || (miet.kat && old.kat !== miet.kat)) { await putObj({ ...old, ...miet }); return { ok: true, aktion: 'geändert', maschine: old.name, ...miet, id: old.id } } return { ok: true, aktion: 'gibt es schon', maschine: old.name, id: old.id } }
  const m = await putObj({ id: rid(), type: 'machine', name, ...miet });
  return { ok: true, aktion: 'angelegt', maschine: m.name, id: m.id };
}
async function mitarbeiter(o) {
  const name = need(o, 'name', 'Name'), email = need(o, 'email', 'E-Mail'), role = o.rolle || 'fahrer';
  if (!['fahrer', 'dispo', 'leiter'].includes(role)) die('--rolle muss fahrer, dispo oder leiter sein.');
  let uid;
  try { uid = (await authCall('accounts:signUp', { email, password: rid(16) + 'A1!', returnSecureToken: true })).localId }
  catch (e) {
    if (/EMAIL_EXISTS/.test(e.message)) return { ok: false, hinweis: `Für ${email} gibt es schon ein Konto. Schick ihm den Einladungs-Link; nach dem Anmelden gibst du ihn im Team frei.` };
    throw e;
  }
  await call(`${DB}/teams/${TEAM}/members/${uid}`, 'PATCH', fields({ name, role, email, t: Date.now() }), token);
  await authCall('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email }).catch(() => {});
  return { ok: true, aktion: 'angelegt', mitarbeiter: name, email, rolle: role, hinweis: 'E-Mail zum Passwort-Setzen wurde verschickt. Danach mit dem Einladungs-Link anmelden.' };
}
async function rolle(o) {
  const email = need(o, 'email', 'E-Mail'), role = need(o, 'rolle', 'fahrer, leiter oder neu');
  const m = (await list('members')).find(x => same(x.email, email)) || die('Kein Mitglied mit dieser E-Mail.');
  await call(`${DB}/teams/${TEAM}/members/${m._id}?updateMask.fieldPaths=role&updateMask.fieldPaths=t`, 'PATCH', fields({ role, t: Date.now() }), token);
  return { ok: true, mitarbeiter: m.name, rolle: role };
}
async function auftrag(o) {
  const name = need(o, 'name', 'Name des Auftrags'), kName = need(o, 'kunde', 'Kunde');
  if (o.datum && !/^\d{4}-\d{2}-\d{2}$/.test(o.datum)) die('--datum bitte als JJJJ-MM-TT, z.B. 2026-12-20.');
  const noMach = /^(ja|1|true)$/i.test(String(o['ohne-maschine'] ?? '')), machs = [...new Set(String(o.maschinen || '').split(',').map(s => s.trim()).filter(Boolean))];
  if (!noMach && !machs.length) die('Bitte --maschinen "Maschine 1,Maschine 2" angeben (Maschine 1 ist Pflicht) – oder --ohne-maschine ja.');
  if (machs.length > 3) die('Höchstens 3 Maschinen je Auftrag.');
  const members = await list('members'), areas = await objs('area');
  const team = (o.team || '').split(',').map(s => s.trim()).filter(Boolean).map(n => members.find(m => same(m.name, n) || same(m.email, n)) || die(`Mitarbeiter „${n}“ nicht gefunden.`));
  const fl = (o.flaechen || '').split(',').map(s => s.trim()).filter(Boolean).map(n => areas.find(a => same(a.name, n) && (!a.kunde || same(a.kunde, kName))) || die(`Fläche „${n}“ nicht gefunden.`));
  if (!(await objs('kunde')).some(k => same(k.name, kName))) await kunde({ name: kName });
  for (const a of fl) if (!a.kunde) await putObj({ ...a, kunde: kName });
  if (!noMach) { const have = (await objs('machine')).map(m => m.name.toLowerCase()); for (const m of machs) if (!have.includes(m.toLowerCase())) await maschine({ name: m }) }
  const j = await putObj({ id: rid(), type: 'job', name, kunde: kName, datum: o.datum || new Date().toLocaleDateString('sv'), resp: o.verantwortlich || me.name,
    assigned: team.map(m => m._id), assignedNames: Object.fromEntries(team.map(m => [m._id, m.name])), areas: fl.map(a => a.id), machines: noMach ? [] : machs, noMach, taet: [...new Set(String(o.taetigkeit || '').split(',').map(s => s.trim()).filter(Boolean))].join(', '), note: o.notiz || '' });
  return { ok: true, aktion: 'angelegt', auftrag: j.name, kunde: j.kunde, datum: j.datum, team: team.map(m => m.name), flaechen: fl.map(a => a.name), maschinen: noMach ? 'ohne Maschine' : machs, taetigkeit: j.taet, id: j.id };
}
const lists = {
  kunden: async () => (await objs('kunde')).map(k => ({ name: k.name, ansprechpartner: k.person, adresse: k.adresse, tel: k.tel, tel2: k.tel2, email: k.email, notiz: k.note, id: k.id })),
  maschinen: async () => (await objs('machine')).map(m => ({ name: m.name, id: m.id, ...(m.kat ? { kategorie: m.kat } : {}), ...(m.miet ? { mietmaschine: true, vermieter: m.vermieter || '' } : {}) })),
  auftraege: async () => (await objs('job')).map(j => ({ name: j.name, kunde: j.kunde, datum: j.datum, erledigt: !!j.done, abgerechnet: !!j.billed, team: Object.values(j.assignedNames || {}), id: j.id })),
  flaechen: async () => (await objs('area')).map(a => ({ name: a.name, kunde: a.kunde || '', art: a.kind, id: a.id })),
  mitarbeiter: async () => (await list('members')).map(m => ({ name: m.name, email: m.email, rolle: m.role, id: m._id }))
};
const actions = { kunde, maschine, mitarbeiter, rolle, auftrag };

try {
await login();
let res;
const hasOpt = Object.keys(opt).some(k => k !== '_');
if (lists[cmd] && !(actions[cmd] && hasOpt)) res = await lists[cmd]();
else if (actions[cmd]) res = await actions[cmd](opt);
else if (cmd === 'import') {
  const items = JSON.parse(readFileSync(opt._ || die('Datei fehlt.'), 'utf8'));
  res = [];
  const order = { kunde: 0, maschine: 1, mitarbeiter: 2, auftrag: 3 };
  for (const it of [...items].sort((a, b) => (order[a.typ] ?? 9) - (order[b.typ] ?? 9))) {
    const f = actions[it.typ]; if (!f) { res.push({ ok: false, fehler: 'unbekannter typ: ' + it.typ }); continue }
    const o = { ...it }; if (Array.isArray(o.team)) o.team = o.team.join(','); if (Array.isArray(o.flaechen)) o.flaechen = o.flaechen.join(',');
    try { res.push(await f(o)) } catch (e) { res.push({ ok: false, typ: it.typ, name: it.name, fehler: e.message }) }
  }
} else die('Unbekannter Befehl. ' + HELP);
console.log(JSON.stringify(res, null, 2));
} catch (e) { console.error('Fehler: ' + e.message); process.exit(1) }
