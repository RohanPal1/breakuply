self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : { title: 'Breakuply', body: 'New activity waiting for you.' };
  event.waitUntil(
    self.registration.showNotification(data.title || 'Breakuply', {
      body: data.body || 'Someone connected or shared a new story.',
      icon: '/globe.svg',
    }),
  );
});
