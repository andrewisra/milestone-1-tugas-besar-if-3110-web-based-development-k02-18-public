// react/src/service-worker.ts
self.addEventListener('push', (event: any) => {
  const data = event.data?.json?.() || {};
  const title = data.title || 'Nimonspedia';
  const body = data.body || 'Anda memiliki notifikasi baru';
  const options: NotificationOptions = {
    body,
    icon: '/icons/icon-192.png',
    data: data.data || {},
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event: any) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/';
  event.waitUntil(clients.openWindow(targetUrl));
});
