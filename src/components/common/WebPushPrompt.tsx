import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  enableWebPushNotifications,
  getWebPushStatus
} from '../../services/analyticsAndPush';

const DISMISS_KEY = 'listco_push_prompt_dismissed_at';
const DISMISS_COOLDOWN_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export const WebPushPrompt: React.FC = () => {
  const { currentScreen, user, firebaseUser, showToast } = useApp();
  const [visible, setVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const status = getWebPushStatus();
    if (!status.supported || status.permission !== 'default' || status.hasToken) {
      setVisible(false);
      return;
    }

    // Do not interrupt Auth, Admin, Partner, or Turnstile Pass screens
    if (
      currentScreen === 'auth' ||
      currentScreen === 'admin-crm' ||
      currentScreen === 'partner' ||
      currentScreen === 'pass'
    ) {
      setVisible(false);
      return;
    }

    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || '0');
      if (dismissedAt && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS) {
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const delayMs = currentScreen === 'pricing' ? 3000 : 8000;
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [currentScreen]);

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore
    }
  };

  const handleOptIn = async () => {
    setSubmitting(true);
    const result = await enableWebPushNotifications({
      uid: firebaseUser?.uid || user?.uid || null,
      email: firebaseUser?.email || user?.email || null,
      currentScreen
    });
    setSubmitting(false);

    if (result.success) {
      setVisible(false);
      showToast('🔔 Bildirimler açıldı! Kampanya ve Listco Pass fırsatlarından anında haberdar olacaksınız.');
    } else if (result.reason) {
      showToast(`ℹ️ ${result.reason}`);
      setVisible(false);
    }
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Bildirim İzni"
      className="fixed bottom-5 left-5 z-40 max-w-sm w-[calc(100vw-2.5rem)] bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200 text-[#F97316] flex items-center justify-center shrink-0 mt-0.5">
          <Bell className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[13px] font-bold text-slate-900 leading-snug">
              {currentScreen === 'pricing'
                ? 'Listco Pass kampanyalarını kaçırmayın'
                : 'Yeni şube ve indirimlerden haberdar olun'}
            </h3>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Kapat"
              className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[12px] text-slate-500 mt-1 leading-relaxed">
            Duyurular, dönemsel abonelik fırsatları ve yeni anlaşmalı çalışma alanları için anlık bildirimleri açın.
          </p>
          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleOptIn}
              className="px-3.5 py-1.5 rounded-full bg-[#F97316] hover:bg-[#ea580c] disabled:opacity-50 text-white text-[12px] font-bold transition-colors cursor-pointer"
            >
              {submitting ? 'Açılıyor...' : 'Bildirimleri Aç'}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="px-3 py-1.5 rounded-full text-slate-600 hover:bg-slate-100 text-[12px] font-semibold transition-colors cursor-pointer"
            >
              Daha Sonra
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
