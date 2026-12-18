// Feld-Tracker Service Worker: nur für Benachrichtigungen (kein Offline-Cache)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.includes('/feld-tracker/') || x.url.includes('index.html')) || cs[0];
    return c ? c.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
