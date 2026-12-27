// Feld-Tracker: Firebase-Anbindung (Anmeldung + Firestore).
// Wird mit esbuild zu vendor/ftfb.js gebündelt: npm run build
import { initializeApp, deleteApp } from 'firebase/app';
import {
  getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, setPersistence, browserLocalPersistence
} from 'firebase/auth';
import {
  initializeFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, getDocs, deleteDoc, collection, query, where,
  onSnapshot, writeBatch, runTransaction
} from 'firebase/firestore';

let CFG = null, auth, db, tid = null, uid = null, subs = [], trailSub = null, H = null;
const korr = {};          // tagDoc -> { entries: {n: doc}, ack: {n, t}, worker, workerName, day }
const J = o => JSON.stringify(o);
const P = s => { try { return JSON.parse(s) } catch { return null } };
const col = name => collection(db, 'teams', tid, name);
const dref = (name, id) => doc(db, 'teams', tid, name, id);
const FIN_T = ['rech', 'rent', 'zahl'];
const PERS_T = ['ausl', 'pdoc'];   // Personal: Auslagen, Dokumente der Mitarbeiterakte – sieht nur der Chef und der Mitarbeiter selbst   // Rechnungen, Entwürfe, Zahlungen: eigene Sammlung, nur Chef/Disponent
const errMsg = e => {
  const c = e?.code || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'E-Mail oder Passwort falsch.';
  if (c.includes('email-already-in-use')) return 'Für diese E-Mail gibt es schon ein Konto – bitte anmelden.';
  if (c.includes('weak-password')) return 'Das Passwort muss mindestens 6 Zeichen haben.';
  if (c.includes('invalid-email')) return 'Bitte eine gültige E-Mail-Adresse eingeben.';
  if (c.includes('too-many-requests')) return 'Zu viele Versuche. Bitte kurz warten.';
  if (c.includes('network')) return 'Keine Internetverbindung.';
  if (c.includes('permission-denied')) return 'Keine Berechtigung.';
  return 'Fehler: ' + (e?.message || c);
};

function korrBuild(tagDoc) {
  const k = korr[tagDoc], ns = Object.keys(k.entries).map(Number).sort((a, b) => a - b);
  if (!ns.length) return;
  const hist = ns.map(n => ({ ...P(k.entries[n].d), byId: k.entries[n].byId })), last = hist.at(-1);
  const t = Math.max(...ns.map(n => k.entries[n].t), k.ack?.t || 0);
  H.onObj({ id: 'korr_tag_' + tagDoc, type: 'korr', tag: 'tag_' + tagDoc, worker: k.worker, workerName: k.workerName, day: k.day,
    start: last.start, end: last.end, pause: last.pause, hist, ack: k.ack?.n || 0, ackT: k.ack?.t || null, by: last.by, byId: last.byId, t });
}
function listen(q, fn) {
  // eigene, noch nicht bestätigte Schreibvorgänge überspringen (die kennt die App schon; abgelehnte sollen nie erscheinen)
  subs.push(onSnapshot(q, s => s.docChanges().forEach(ch => { if (!ch.doc.metadata.hasPendingWrites && ch.type !== 'removed') fn(ch.doc.id, ch.doc.data(), ch.type) }), e => H.onErr?.(errMsg(e))));
}
// Objekt aus der Datenbank prüfen: Art und Löschmarke müssen zum Inhalt passen (schützt vor untergeschobenen Inhalten)
function objOk(o, x) { return o && (o.type || '') === (x.type || '') && !!o.deleted === !!x.del }
const kSafe = k => String(k).replace(/[^a-z0-9äöüß]+/g, '_').slice(0, 40) + '_' + [...String(k)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
function trailFn(id, x, type) {
  if (type === 'removed') return;
  const d = P(x.d); if (d) H.onTrail(x.uid, String(x.day), String(x.n), d);
}

window.FTFB = {
  errMsg,
  init(cfg) {
    CFG = cfg; const app = initializeApp(cfg);
    auth = getAuth(app);
    db = initializeFirestore(app, { ignoreUndefinedProperties: true });
    if (cfg.emulator) {
      connectAuthEmulator(auth, 'http://' + cfg.emulator.auth, { disableWarnings: true });
      const [h, p] = cfg.emulator.firestore.split(':'); connectFirestoreEmulator(db, h, +p);
    }
    setPersistence(auth, browserLocalPersistence).catch(() => {});
  },
  onAuth(cb) { onAuthStateChanged(auth, u => { uid = u?.uid || null; cb(u) }) },
  user: () => auth.currentUser,
  login: (e, p) => signInWithEmailAndPassword(auth, e, p),
  register: (e, p) => createUserWithEmailAndPassword(auth, e, p),
  reset: e => sendPasswordResetEmail(auth, e),
  logout() { this.stop(); return signOut(auth) },

  async createTeam(name, firma, myName) {
    const t = doc(collection(db, 'teams')).id, b = writeBatch(db), now = Date.now();
    b.set(doc(db, 'teams', t), { owner: uid, name, firma: firma || '', t: now });
    b.set(doc(db, 'teams', t, 'members', uid), { name: myName, role: 'leiter', email: auth.currentUser.email || '', t: now });
    await b.commit(); return t;
  },
  async joinTeam(t, myName) {   // liefert die Rolle oder null, wenn es das Team nicht gibt
    const r = doc(db, 'teams', t, 'members', uid);
    const s = await getDoc(r).catch(() => null);
    if (s?.exists()) return s.data().role;
    await setDoc(r, { name: myName, role: 'neu', email: auth.currentUser.email || '', t: Date.now() });
    return 'neu';
  },
  watchMe(t, cb) { return onSnapshot(doc(db, 'teams', t, 'members', uid), s => cb(s.exists() ? s.data() : null), () => cb(null)) },
  watchTeam(t, cb) { return onSnapshot(doc(db, 'teams', t), s => cb(s.exists() ? s.data() : null), () => cb(null)) },
  watchMembers(t, cb) {
    const m = {};
    return onSnapshot(collection(db, 'teams', t, 'members'), s => { s.docChanges().forEach(ch => { if (ch.type === 'removed') delete m[ch.doc.id]; else m[ch.doc.id] = ch.doc.data() }); cb({ ...m }) }, () => {});
  },
  setMember: (t, id, patch) => setDoc(doc(db, 'teams', t, 'members', id), { ...patch, t: Date.now() }, { merge: true }),
  removeMember: (t, id) => deleteDoc(doc(db, 'teams', t, 'members', id)),
  // Mitarbeiter fest anlegen: Konto über eine zweite App-Instanz (der Chef bleibt angemeldet), Mitglied mit Rolle eintragen, E-Mail zum Passwort-Setzen schicken
  async createMember(t, { name, email, role, ...extra }) {
    const aux = initializeApp(CFG, 'neu-' + Date.now()), a2 = getAuth(aux);
    if (CFG.emulator) connectAuthEmulator(a2, 'http://' + CFG.emulator.auth, { disableWarnings: true });
    let nu;
    try { nu = (await createUserWithEmailAndPassword(a2, email, crypto.randomUUID() + 'Aa1!')).user.uid }
    finally { await signOut(a2).catch(() => {}); await deleteApp(aux).catch(() => {}) }
    await setDoc(doc(db, 'teams', t, 'members', nu), { name, email, role, ...extra, t: Date.now() });
    await sendPasswordResetEmail(auth, email).catch(() => {});
    return nu;
  },
  // Fortlaufende Nummer (z.B. Rechnungen) – in einer Transaktion, damit keine Nummer doppelt vergeben wird
  nextNr: (t, kind, min = 0) => runTransaction(db, async tr => {
    const r = doc(db, 'teams', t, 'nr', kind), s = await tr.get(r), n = Math.max(s.exists() ? s.data().n : 0, min) + 1;
    tr.set(r, { n, by: uid, t: Date.now() }); return n;
  }),
  setTeam: (t, patch) => setDoc(doc(db, 'teams', t), patch, { merge: true }),

  // Synchronisation starten. h = { onObj(o), onPos(id, d), onTrail(id, day, n, d), onErr(msg) }
  start(t, h, opt) {
    this.stop(); tid = t; H = h;
    const since = opt.since || 0;
    if (opt.kunde) {   // Kundenzugang: nur die eigenen Daten (Flächen, Aufträge, Fuhren), Firmenlogo und die Spuren auf den eigenen Aufträgen
      listen(query(col('objs'), where('kk', '==', opt.kunde)), (id, x) => { const o = P(x.d); if (objOk(o, x)) H.onObj({ ...o, byId: x.byId }, x) });
      subs.push(onSnapshot(dref('objs', 'cfg'), s => { const x = s.data(); const o = x && P(x.d); if (objOk(o, x)) H.onObj({ ...o, byId: x.byId }, x) }, () => {}));
      subs.push(onSnapshot(query(col('ktrail'), where('kk', '==', opt.kunde)), s => s.docChanges().forEach(ch => trailFn(ch.doc.id, ch.doc.data(), ch.type)), e => H.onErr?.(errMsg(e))));
      return;
    }
    listen(query(col('objs'), where('t', '>', since)), (id, x) => { const o = P(x.d); if (objOk(o, x)) H.onObj({ ...o, byId: x.byId }, x) });
    listen(col('pos'), (id, x, type) => { if (type !== 'removed' && id !== uid) { const d = P(x.d); if (d) H.onPos(id, d) } });
    if (opt.leader) listen(query(col('fin'), where('t', '>', since)), (id, x) => { const o = P(x.d); if (objOk(o, x)) H.onObj({ ...o, byId: x.byId }, x) });
    if (opt.leader) listen(query(col('tags'), where('t', '>', since)), (id, x) => { const o = P(x.d); if (o) H.onObj({ ...o, byId: x.uid, id: 'tag_' + id }) });
    // Personal: Fehler still (z.B. solange die neuen Regeln noch nicht in der Konsole eingetragen sind)
    subs.push(onSnapshot(opt.chef ? query(col('pers'), where('t', '>', since)) : query(col('pers'), where('uid', '==', uid)), s => s.docChanges().forEach(ch => { if (ch.doc.metadata.hasPendingWrites || ch.type === 'removed') return; const x = ch.doc.data(), o = P(x.d); if (objOk(o, x)) H.onObj({ ...o, byId: x.byId }, x) }), () => { H.persErr = true }));
    const kq = opt.leader ? query(col('korr'), where('t', '>', since)) : query(col('korr'), where('worker', '==', uid));
    const aq = opt.leader ? query(col('acks'), where('t', '>', since)) : query(col('acks'), where('worker', '==', uid));
    listen(kq, (id, x) => { const k = korr[x.tag] || (korr[x.tag] = { entries: {} }); Object.assign(k, { worker: x.worker, workerName: x.workerName, day: x.day }); k.entries[x.n] = x; korrBuild(x.tag) });
    listen(aq, (id, x) => { const k = korr[x.tag] || (korr[x.tag] = { entries: {} }); if (!k.ack || x.n > k.ack.n) k.ack = { n: x.n, t: x.t }; korrBuild(x.tag) });
    this.trailScope(opt.trailFrom ?? 0);
  },
  // Spuren live laden ab Tag "from" (ms, Mitternacht); 0 = keine Spuren laden
  trailScope(from) {
    if (trailSub) { trailSub(); trailSub = null }
    if (!tid || !from) return;
    trailSub = onSnapshot(query(col('trail'), where('day', '>=', from)), s => s.docChanges().forEach(ch => { if (!ch.doc.metadata.hasPendingWrites) trailFn(ch.doc.id, ch.doc.data(), ch.type) }), e => H.onErr?.(errMsg(e)));
  },
  // Archiv: alle Spuren eines Auftrags einmalig laden
  async jobTrails(jobId) {
    const s = await getDocs(query(col('trail'), where('jobs', 'array-contains', jobId)));
    s.forEach(d => trailFn(d.id, d.data(), 'added'));
    return s.size;
  },
  stop() { subs.forEach(u => u()); subs = []; if (trailSub) { trailSub(); trailSub = null } tid = null },

  // Schreiben (gleiche "Themen" wie beim MQTT-Team)
  pub(sub, o, opt = {}) {
    if (!tid || !uid) return Promise.resolve();
    const [kind, , a, b] = sub.split('/'), now = Date.now();
    const fail = e => H?.onErr?.(errMsg(e));
    if (kind === 'pos') return setDoc(dref('pos', uid), { uid, d: J(o), t: now }).catch(fail);
    if (kind === 'trail') {
      const id = `${uid}_${a}_${b}`;
      if (!o) return deleteDoc(dref('trail', id)).catch(() => {});
      // Kopie nur mit den Punkten je Kunde (für den Kundenzugang – der Kunde sieht nie die ganze Tagesspur)
      const byK = {}; for (const p of o.pts) { const k = p[4] && H?.kkJob?.(p[4]); if (k) (byK[k] ||= []).push(p) }
      for (const [k, pts] of Object.entries(byK)) setDoc(dref('ktrail', `${id}_${kSafe(k)}`), { uid, day: +a, n: +b, kk: k, d: J({ name: o.name, pts }), t: now }).catch(() => {});
      return setDoc(dref('trail', id), { uid, day: +a, n: +b, jobs: [...new Set(o.pts.map(p => p[4]).filter(Boolean))], d: J(o), t: now }).catch(fail);
    }
    if (o.type === 'tag') {
      const id = `${uid}_${o.day}`;
      return setDoc(dref('tags', id), { uid, day: o.day, end: o.end || null, d: J(o), t: now }).catch(() => {});   // nach Feierabend gesperrt
    }
    if (o.type === 'korr') {
      const tagDoc = o.tag.replace(/^tag_/, ''), k = korr[tagDoc] || { entries: {} }, have = Math.max(0, ...Object.keys(k.entries).map(Number));
      const ps = [];
      korr[tagDoc] = k; Object.assign(k, { worker: o.worker, workerName: o.workerName || '', day: o.day });
      (o.hist || []).forEach((e, i) => { const n = i + 1; if (n > have && e.byId === uid) { const x = { tag: tagDoc, worker: o.worker, workerName: o.workerName || '', day: o.day, n, byId: uid, d: J(e), t: e.t || now }; k.entries[n] = x; ps.push(setDoc(dref('korr', `${tagDoc}_${n}`), x).catch(e2 => { delete k.entries[n]; fail(e2) })) } });
      if (o.worker === uid && o.ack > (k.ack?.n || 0)) { k.ack = { n: o.ack, t: now }; ps.push(setDoc(dref('acks', `${tagDoc}_${o.ack}`), { tag: tagDoc, worker: uid, n: o.ack, t: now }).catch(fail)) }
      return Promise.all(ps);
    }
    if (PERS_T.includes(o.type)) return setDoc(dref('pers', o.id), { d: J(o), type: o.type, uid: o.uid, st: o.st || '', byId: uid, t: o.t || now, del: !!o.deleted }).catch(fail);
    if (FIN_T.includes(o.type)) return setDoc(dref('fin', o.id), { d: J(o), type: o.type, byId: opt.byId || uid, t: o.t || now, del: !!o.deleted }).catch(fail);
    return setDoc(dref('objs', o.id), { d: J(o), type: o.type || '', kk: H?.kk?.(o) || '', byId: opt.byId || uid, t: o.t || now, del: !!o.deleted }).catch(fail);
  }
};
