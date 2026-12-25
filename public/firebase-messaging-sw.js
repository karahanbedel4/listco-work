/* eslint-disable no-undef */
/**
 * Firebase Cloud Messaging (FCM) Background Service Worker for listco.work
 * Receives Web Push campaigns, announcements, and abandoned-pricing re-engagement messages
 * even when the browser tab is in the background or closed.
 */
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');

(function initListcoMessagingSw() {
  try {
    const params = new URL(self.location.href).searchParams;
    const config = {
      apiKey: params.get('apiKey') || '',
      authDomain: params.get('authDomain') || '',
      projectId: params.get('projectId') || '',
      storageBucket: params.get('storageBucket') || '',
      messagingSenderId: params.get('messagingSenderId') || '',
      appId: params.get('appId') || ''
    };

    if (!config.apiKey || !config.projectId || !config.messagingSenderId || !config.appId) {
      return;
    }

    if (!firebase.apps.length) {
      firebase.initializeApp(config);
    }

    const messaging = firebase.messaging();

    messaging.onBackgroundMessage(function (payload) {
      const notification = payload.notification || {};
      const data = payload.data || {};
      const title = notification.title || data.title || 'listco.work';
      const options = {
        body:
          notification.body ||
          data.body ||
          'Yeni kampanya ve Listco Pass fırsatlarını keşfedin.',
        icon: notification.icon || '/favicon.svg',
        badge: '/favicon.svg',
        data: {
          url: data.url || payload.fcmOptions?.link || '/listco-pass-paketler'
        }
      };

      return self.registration.showNotification(title, options);
    });
  } catch (err) {
    console.warn('[listco SW] FCM initialization skipped:', err);
  }
})();

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const targetUrl =
    (event.notification && event.notification.data && event.notification.data.url) ||
    '/listco-pass-paketler';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
