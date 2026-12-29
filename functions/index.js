// Feld-Tracker: Claude-Assistent für Chef-Zugänge (Prüfen und Auswerten, nur lesend).
// Der Anthropic-Schlüssel liegt im Google Secret Manager unter dem Namen ANTHROPIC_API_KEY –
// nie im App-Code. Aufruf: POST mit Firebase-Anmeldetoken (Authorization: Bearer …).
import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import Anthropic from '@anthropic-ai/sdk';

initializeApp();
const KEY = defineSecret('ANTHROPIC_API_KEY');
const db = getFirestore();
const MODEL = 'claude-opus-5-6';
const DAY_LIMIT = 150;              // Anfragen je Team und Tag (Kostenbremse)
const DAYS = 120;                   // Daten der letzten 120 Tage mitgeben

const P = s => { try { return JSON.parse(s) } catch { return null } };
// Große oder unnötige Felder weglassen (Fotos, Koordinaten, Unterschriften, Spuren)
const DROP = new Set(['img', 'c', 'sig', 'sign', 'pts', 'trail', 'foto', 'photo', 'logo', 'segs', 'track', 'geo', 'pos']);
function slim(o) {
  if (Array.isArray(o)) return o.map(slim);
  if (!o || typeof o !== 'object') return typeof o === 'string' && o.startsWith('data:') ? '[Datei]' : o;
  const r = {};
  for (const [k, v] of Object.entries(o)) { if (DROP.has(k) || v == null || v === '') continue; r[k] = slim(v) }
  return r;
}
const SKIP_T = new Set(['point', 'dev', 'kick', 'way', 'korr', 'msg']);

async function teamData(t) {
  const since = Date.now() - DAYS * 864e5, ref = db.collection('teams').doc(t);
  const [team, mem, objs, fin, pers, tags] = await Promise.all([
    ref.get(), ref.collection('members').get(), ref.collection('objs').get(), ref.collection('fin').get(),
    ref.collection('pers').where('type', '==', 'ausl').get(), ref.collection('tags').where('t', '>', since).get()]);
  const names = {}; const mitarbeiter = mem.docs.map(d => { const m = d.data(); names[d.id] = m.name; return { name: m.name, rolle: m.role } });
  const out = { firma: team.data()?.firma || team.data()?.name || '', heute: new Date().toISOString().slice(0, 10), mitarbeiter, objekte: {}, finanzen: [], auslagen: [], arbeitstage: [] };
  for (const d of objs.docs) {
    const x = d.data(), o = P(x.d); if (!o || x.del || o.deleted || SKIP_T.has(o.type)) continue;
    if (o.type === 'eins' && (o.t || x.t || 0) < since) continue;
    if (o.type === 'area') { (out.objekte.area ||= []).push({ id: o.id, name: o.name, kunde: o.kunde, art: o.kind, ha: o.ha }); continue }
    (out.objekte[o.type] ||= []).push(slim(o));
  }
  for (const d of fin.docs) { const x = d.data(), o = P(x.d); if (o && !x.del) out.finanzen.push(slim(o)) }
  for (const d of pers.docs) { const x = d.data(), o = P(x.d); if (o && !x.del) out.auslagen.push({ ...slim(o), mitarbeiter: names[x.uid] || '' }) }
  for (const d of tags.docs) { const x = d.data(), o = P(x.d); if (o) out.arbeitstage.push({ mitarbeiter: names[x.uid] || '', ...slim(o) }) }
  return out;
}

const SYSTEM = `Du bist der eingebaute Assistent im Feld-Tracker, der Software eines landwirtschaftlichen Lohnunternehmens.
Du sprichst mit dem Chef (Rolle "leiter"). Antworte auf Deutsch, kurz, klar und praktisch – der Chef ist kein Techniker.
Du bekommst unten die aktuellen Daten des Betriebs als JSON: Aufträge (job), Einsätze (eins), Kunden (kunde), Dienstleistungen
mit Preisen (dienst), Maschinen (machine), Fuhren, Tankungen, Rechnungsentwürfe (rent), festgeschriebene Rechnungen (rech),
Zahlungen (zahl), Auslagen der Mitarbeiter und Arbeitstage (Stempelzeiten, Zeiten in Millisekunden).
Deine Aufgabe in dieser Version: prüfen, auswerten, erklären und Vorschläge machen. Du kannst noch nichts in der App ändern –
sag dann, wo der Chef es in der App selbst erledigt (z.B. Büro → Abrechnung, Büro → Personal, Handy → Disposition).
Rechne sorgfältig nach. Wenn Daten fehlen oder unklar sind, sag das offen, statt zu raten. Nenne Aufträge, Kunden und
Rechnungsnummern beim Namen. Zeige keine internen IDs. Nutze Aufzählungen und kurze Tabellen, wo sie helfen.`;

export const claude = onRequest({ region: 'europe-west3', secrets: [KEY], cors: true, timeoutSeconds: 300, memory: '512MiB', maxInstances: 5 }, async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).json({ err: 'Nur POST' });
    const tok = (req.get('Authorization') || '').replace(/^Bearer /, '');
    const user = await getAuth().verifyIdToken(tok).catch(() => null);
    if (!user) return res.status(401).json({ err: 'Bitte neu anmelden.' });
    const { tid, msgs } = req.body || {};
    if (typeof tid !== 'string' || !/^[A-Za-z0-9]{10,40}$/.test(tid) || !Array.isArray(msgs) || !msgs.length) return res.status(400).json({ err: 'Ungültige Anfrage.' });
    const me = (await db.doc(`teams/${tid}/members/${user.uid}`).get()).data();
    if (me?.role !== 'leiter') return res.status(403).json({ err: 'Der Assistent ist nur für Chef-Zugänge.' });
    // Tageslimit je Team
    const day = new Date().toISOString().slice(0, 10), uref = db.doc(`teams/${tid}/ai/u${day}`);
    const used = await db.runTransaction(async tr => { const s = await tr.get(uref), n = (s.data()?.n || 0) + 1; if (n <= DAY_LIMIT) tr.set(uref, { n, t: Date.now() }, { merge: true }); return n });
    if (used > DAY_LIMIT) return res.status(429).json({ err: `Tageslimit von ${DAY_LIMIT} Anfragen erreicht – morgen geht es weiter.` });

    const data = await teamData(tid);
    const history = msgs.slice(-20).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 8000) })).filter(m => m.content);
    if (history[0]?.role !== 'user') history.shift();
    const client = new Anthropic({ apiKey: KEY.value() });
    const r = await client.beta.messages.create({
      model: MODEL, max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      output_config: { effort: 'medium' },
      system: [{ type: 'text', text: SYSTEM }, { type: 'text', text: 'Daten des Betriebs (JSON):\n' + JSON.stringify(data), cache_control: { type: 'ephemeral' } }],
      messages: history,
    });
    if (r.stop_reason === 'refusal') return res.json({ text: 'Dazu kann ich leider nichts sagen. Bitte die Frage anders formulieren.' });
    const text = r.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
    await uref.set({ inTok: FieldValue.increment(r.usage?.input_tokens || 0), outTok: FieldValue.increment(r.usage?.output_tokens || 0), cacheTok: FieldValue.increment(r.usage?.cache_read_input_tokens || 0) }, { merge: true }).catch(() => {});
    res.json({ text: text || '(keine Antwort)', cut: r.stop_reason === 'max_tokens' });
  } catch (e) {
    console.error(e);
    const st = e?.status;
    res.status(500).json({ err: st === 401 ? 'Der Claude-Schlüssel fehlt oder ist ungültig (Secret ANTHROPIC_API_KEY).' : st === 429 ? 'Claude ist gerade ausgelastet – bitte gleich nochmal.' : 'Fehler beim Assistenten: ' + (e?.message || e) });
  }
});
