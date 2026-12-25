import {
  getMessaging,
  getToken,
  onMessage,
  isSupported as isMessagingSupported,
  Messaging
} from 'firebase/messaging';
import {
  getAnalytics,
  logEvent as firebaseLogEvent,
  isSupported as isAnalyticsSupported,
  Analytics
} from 'firebase/analytics';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { app, db, firebasePublicConfig } from './firebase';

// Public VAPID Web Push Certificate Key (Firebase Cloud Messaging Web Push)
export const FIREBASE_WEB_PUSH_VAPID_KEY =
  import.meta.env.VITE_FIREBASE_VAPID_KEY ||
  'BDt2pit4jdNcCjiBb0DDM3pDlYexSU1Rdd0nauZJm2fg5ed_Iz7GWsYQjDD3Kxojje8yBuuwSjJmZwiW12Ti-e4';

export type PushSegment =
  | 'general'
  | 'pricing_abandoned'
  | 'checkout_started'
  | 'active_member';

const STORAGE_PUSH_TOKEN_KEY = 'listco_fcm_token';
const STORAGE_PUSH_DOC_ID_KEY = 'listco_fcm_subscriber_id';

let analyticsInstance: Analytics | null = null;
let analyticsInitPromise: Promise<Analytics | null> | null = null;
let messagingInstance: Messaging | null = null;

// Track Pricing Funnel Session in memory
interface PricingSessionState {
  enteredAt: number | null;
  convertedToCheckout: boolean;
  selectedPlan: string | null;
}

const pricingSession: PricingSessionState = {
  enteredAt: null,
  convertedToCheckout: false,
  selectedPlan: null
};

async function hashTokenToDocId(token: string): Promise<string> {
  try {
    const encoded = new TextEncoder().encode(token);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `sub_${hex.slice(0, 32)}`;
  } catch {
    let hash = 0;
    for (let i = 0; i < token.length; i++) {
      hash = (hash * 31 + token.charCodeAt(i)) | 0;
    }
    return `sub_${Math.abs(hash).toString(16)}_${token.length}`;
  }
}

/**
 * Lazily initializes Firebase Analytics (GA4) when supported and measurementId is configured.
 */
export function initFirebaseAnalytics(): Promise<Analytics | null> {
  if (analyticsInitPromise) return analyticsInitPromise;

  analyticsInitPromise = (async () => {
    try {
      if (typeof window === 'undefined') return null;
      if (!firebasePublicConfig.measurementId) return null;
      const supported = await isAnalyticsSupported();
      if (!supported) return null;
      analyticsInstance = getAnalytics(app);
      return analyticsInstance;
    } catch {
      return null;
    }
  })();

  return analyticsInitPromise;
}

/**
 * Sends a structured analytics event to both Google Analytics 4 (gtag)
 * and Firebase Analytics (when measurementId is available).
 */
export function trackAnalyticsEvent(
  eventName: string,
  params: Record<string, string | number | boolean | undefined> = {}
): void {
  if (typeof window === 'undefined') return;

  const cleanParams: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) {
      cleanParams[k] = v;
    }
  }

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, cleanParams);
    }
  } catch {
    // Ignore ad-blocker or gtag errors
  }

  if (analyticsInstance) {
    try {
      firebaseLogEvent(analyticsInstance, eventName, cleanParams);
    } catch {
      // Ignore Firebase Analytics runtime errors
    }
  } else if (firebasePublicConfig.measurementId) {
    initFirebaseAnalytics().then((instance) => {
      if (instance) {
        try {
          firebaseLogEvent(instance, eventName, cleanParams);
        } catch {
          // Ignore
        }
      }
    });
  }
}

export function trackPageView(screen: string, path: string, title?: string): void {
  trackAnalyticsEvent('page_view', {
    page_title: title || document.title || 'listco.work',
    page_path: path,
    screen_name: screen
  });
}

/**
 * Funnel Helpers: Track visitors who enter /listco-pass-paketler and exit without taking action.
 */
export function markPricingPageEntered(userLoggedIn: boolean): void {
  pricingSession.enteredAt = Date.now();
  pricingSession.convertedToCheckout = false;
  pricingSession.selectedPlan = null;

  trackAnalyticsEvent('view_pricing', {
    page_path: '/listco-pass-paketler',
    user_logged_in: userLoggedIn
  });
}

export function markPricingPlanSelected(planTier: string, billingCycle?: string): void {
  pricingSession.convertedToCheckout = true;
  pricingSession.selectedPlan = planTier;

  trackAnalyticsEvent('select_plan', {
    plan_tier: planTier,
    billing_cycle: billingCycle || 'monthly'
  });
  trackAnalyticsEvent('begin_checkout', {
    plan_tier: planTier,
    currency: 'TRY'
  });

  void updateStoredPushSubscriberSegment('checkout_started', '/kurumsal-b2b-ofis', planTier);
}

export function flushPricingExitIfNoAction(
  exitDestination: string,
  userLoggedIn: boolean
): void {
  if (!pricingSession.enteredAt) return;

  const secondsOnPage = Math.max(1, Math.round((Date.now() - pricingSession.enteredAt) / 1000));
  const didConvert = pricingSession.convertedToCheckout;

  // Reset session so we don't fire duplicate exit events
  pricingSession.enteredAt = null;
  pricingSession.convertedToCheckout = false;

  if (!didConvert && exitDestination !== 'checkout') {
    trackAnalyticsEvent('pricing_exit_no_action', {
      seconds_on_pricing: secondsOnPage,
      exit_destination: exitDestination,
      user_logged_in: userLoggedIn
    });

    // Tag opted-in Web Push subscriber so they can receive targeted re-engagement campaigns
    void updateStoredPushSubscriberSegment('pricing_abandoned', '/listco-pass-paketler');
  }
}

export function getWebPushStatus(): {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
  hasToken: boolean;
} {
  if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
    return { supported: false, permission: 'unsupported', hasToken: false };
  }
  const hasToken = Boolean(localStorage.getItem(STORAGE_PUSH_TOKEN_KEY));
  return {
    supported: true,
    permission: Notification.permission,
    hasToken
  };
}

/**
 * Registers FCM Service Worker, requests browser notification permission,
 * obtains Web Push FCM token using the project VAPID key, and saves subscriber to Firestore.
 */
export async function enableWebPushNotifications(context?: {
  uid?: string | null;
  email?: string | null;
  currentScreen?: string;
  segment?: PushSegment;
}): Promise<{ success: boolean; token?: string; reason?: string }> {
  try {
    if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
      return { success: false, reason: 'Bu tarayıcı Web Push bildirimlerini desteklemiyor.' };
    }

    const messagingSupported = await isMessagingSupported();
    if (!messagingSupported) {
      return { success: false, reason: 'Tarayıcı ortamı anlık bildirimleri desteklemiyor.' };
    }

    let permission = Notification.permission;
    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }

    if (permission !== 'granted') {
      trackAnalyticsEvent('push_notification_denied', {
        permission_state: permission
      });
      return {
        success: false,
        reason: 'Bildirim izni reddedildi. Tarayıcı ayarlarından izin verebilirsiniz.'
      };
    }

    // Build Service Worker URL with public Firebase web config parameters
    const swParams = new URLSearchParams({
      apiKey: firebasePublicConfig.apiKey,
      authDomain: firebasePublicConfig.authDomain,
      projectId: firebasePublicConfig.projectId,
      storageBucket: firebasePublicConfig.storageBucket,
      messagingSenderId: firebasePublicConfig.messagingSenderId,
      appId: firebasePublicConfig.appId
    });

    const registration = await navigator.serviceWorker.register(
      `/firebase-messaging-sw.js?${swParams.toString()}`,
      { scope: '/' }
    );
    await navigator.serviceWorker.ready;

    if (!messagingInstance) {
      messagingInstance = getMessaging(app);
    }

    const token = await getToken(messagingInstance, {
      vapidKey: FIREBASE_WEB_PUSH_VAPID_KEY,
      serviceWorkerRegistration: registration
    });

    if (!token) {
      return { success: false, reason: 'Bildirim anahtarı alınamadı. Lütfen tekrar deneyin.' };
    }

    const docId = await hashTokenToDocId(token);
    try {
      localStorage.setItem(STORAGE_PUSH_TOKEN_KEY, token);
      localStorage.setItem(STORAGE_PUSH_DOC_ID_KEY, docId);
    } catch {
      // Ignore storage quota errors
    }

    const segment: PushSegment =
      context?.segment || (context?.currentScreen === 'pricing' ? 'pricing_abandoned' : 'general');

    await setDoc(
      doc(db, 'push_subscribers', docId),
      {
        token,
        uid: context?.uid || null,
        email: context?.email || null,
        segment,
        lastPage: window.location.pathname || '/',
        status: 'active',
        platform: 'web',
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp()
      },
      { merge: true }
    );

    trackAnalyticsEvent('push_notification_opt_in', {
      segment,
      page_path: window.location.pathname || '/'
    });

    return { success: true, token };
  } catch (err) {
    console.warn('[WebPush] Activation failed:', err);
    return {
      success: false,
      reason: 'Bildirim servisi şu an başlatılamadı (HTTPS ve tarayıcı izni gereklidir).'
    };
  }
}

/**
 * Updates behavioral targeting segment for an already opted-in Web Push subscriber.
 */
export async function updateStoredPushSubscriberSegment(
  segment: PushSegment,
  lastPage: string,
  interestedPlan?: string
): Promise<void> {
  try {
    const token = localStorage.getItem(STORAGE_PUSH_TOKEN_KEY);
    const docId = localStorage.getItem(STORAGE_PUSH_DOC_ID_KEY);
    if (!token || !docId) return;

    const payload: Record<string, unknown> = {
      token,
      segment,
      lastPage,
      status: 'active',
      platform: 'web',
      updatedAt: serverTimestamp()
    };
    if (interestedPlan) {
      payload.interestedPlan = interestedPlan;
    }

    await setDoc(doc(db, 'push_subscribers', docId), payload, { merge: true });
  } catch {
    // Non-critical background enrichment
  }
}

/**
 * Listens for foreground Firebase Cloud Messaging push payloads while the user is browsing.
 */
export async function attachForegroundPushListener(
  onReceive: (payload: { title: string; body: string; url?: string }) => void
): Promise<(() => void) | null> {
  try {
    if (typeof window === 'undefined') return null;
    const supported = await isMessagingSupported();
    if (!supported) return null;

    if (!messagingInstance) {
      messagingInstance = getMessaging(app);
    }

    const unsubscribe = onMessage(messagingInstance, (payload) => {
      const title = payload.notification?.title || payload.data?.title || 'listco.work';
      const body =
        payload.notification?.body ||
        payload.data?.body ||
        'Yeni duyuru veya kampanya bildiriminiz var.';
      const url = payload.data?.url || payload.fcmOptions?.link;
      onReceive({ title, body, url });
    });

    return unsubscribe;
  } catch {
    return null;
  }
}
