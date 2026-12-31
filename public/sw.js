// Service worker for admin web push alerts. It does not cache anything.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title || 'B2 Transport', {
        body: data.body || '',
        icon: '/brand/admin-icon-512.png',
        badge: '/b2transport_logo_circle.png',
        vibrate: [200, 100, 200],
        requireInteraction: true,
        data: { url: data.url || '/admin/registrations' },
      }),
      // Tell open admin pages to refresh the bell at once.
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
        windows.forEach((w) => w.postMessage({ type: 'partners:changed' }));
      }),
    ])
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.url, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => w.url === url);
      return open ? open.focus() : self.clients.openWindow(url);
    })
  );
});
