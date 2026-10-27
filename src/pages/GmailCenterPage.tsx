import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Send, ShieldCheck, CheckCircle2, RefreshCw, QrCode, Calendar, Sparkles, UserCheck, AlertCircle } from 'lucide-react';
import { GmailMessageItem } from '../services/gmailService';

export const GmailCenterPage: React.FC = () => {
  const {
    gmailUser,
    gmailAccessToken,
    isGmailAuthenticated,
    gmailMessages,
    isGmailLoading,
    loginToGmail,
    logoutFromGmail,
    loadGmailInbox,
    sendAutomatedEmail,
    showToast,
    user
  } = useApp();

  const [activeTab, setActiveTab] = useState<'inbox' | 'compose' | 'templates'>('templates');
  const [recipientEmail, setRecipientEmail] = useState(user?.email || 'karahanbedel@gmail.com');
  const [emailSubject, setEmailSubject] = useState('listco.work · Üyelik ve Rezervasyon Onayı');
  const [emailBody, setEmailBody] = useState(
    'Merhaba,\n\nlistco.work platformundaki aboneliğiniz başarıyla onaylanmıştır. Tüm Türkiye\'deki 250+ coworking şubemize dijital turnike QR kodunuz ile anında giriş yapabilirsiniz.\n\nİyi çalışmalar dileriz,\nlistco.work Ekibi'
  );
  const [isSending, setIsSending] = useState(false);

  // Template helper selector
  const handleSelectTemplate = (type: 'membership' | 'billing' | 'checkin' | 'event') => {
    setActiveTab('compose');
    if (type === 'membership') {
      setEmailSubject('listco.work - Üyelik Kaydınız Onaylandı 🎉');
      setEmailBody(
        `Sayın ${user?.name || 'Değerli Üyemiz'},\n\nlistco.work (${user?.membershipTier || 'Standart Pass'}) aboneliğiniz onaylanmıştır. Şubelerimizdeki turnike ve karşılama bankolarından QR kodunuzu okutarak hemen çalışmaya başlayabilirsiniz.\n\nHoş geldiniz!`
      );
    } else if (type === 'billing') {
      setEmailSubject('listco.work - Aylık Abonelik ve Fatura Takip Özeti 📊');
      setEmailBody(
        `Merhaba ${user?.name || 'Üyemiz'},\n\nCari döneme ait aylık coworking kullanım raporunuz ve fatura özetiniz eklenmiştir.\n\nToplam Gün Kullanımı: 12 Gün\nKullanılan Barista Kahve: 4 Adet\nToplam Tutar: 3,850 TRY + KDV\n\nlistco.work kurumsal portal üzerinden detayları inceleyebilirsiniz.`
      );
    } else if (type === 'checkin') {
      setEmailSubject('listco.work - QR Check-in Giriş Bildirimi 📍');
      setEmailBody(
        `Bilgilendirme: Hesabınıza bağlı QR kod ile Levent Plaza şubemize başarılı giriş (Check-in) yapılmıştır.\n\nGiriş Saati: ${new Date().toLocaleTimeString('tr-TR')}\nİyi çalışmalar dileriz!`
      );
    } else if (type === 'event') {
      setEmailSubject('listco.work Luma - Yeni Etkinlik Duyurusu 🚀');
      setEmailBody(
        `Merhaba,\n\nBu hafta sonu Maslak Lounge şubemizde düzenlenecek "AI & Startup Networking" etkinliğimize davetlisiniz.\n\nTarih: Bu Cuma, 19:00\nKontenjan: Kalan 6 yer\n\nKayıt için uygulamamızı ziyaret edebilirsiniz.`
      );
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGmailAuthenticated) {
      showToast('Lütfen önce Gmail hesabınızla giriş yapın.');
      return;
    }
    if (!recipientEmail || !emailSubject || !emailBody) {
      showToast('Lütfen alıcı mail, konu ve mesaj alanlarını doldurun.');
      return;
    }

    const confirmed = window.confirm(`Bu maili ${recipientEmail} adresine Gmail üzerinden göndermek istediğinize emin misiniz?`);
    if (!confirmed) return;

    setIsSending(true);
    try {
      await sendAutomatedEmail(recipientEmail, emailSubject, emailBody);
      showToast(`Mail başarıyla gönderildi: ${recipientEmail}`);
      setActiveTab('inbox');
    } catch (err: any) {
      showToast(`Mail gönderilemedi: ${err.message || 'Hata oluştu'}`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Header Banner */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-slate-700">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-orange/20 text-brand-orange text-xs font-bold border border-brand-orange/30">
              <Mail className="w-3.5 h-3.5" />
              <span>Google Gmail & Bildirim Otomasyonu</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Gmail Mail ve Takip Merkezi
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl">
              Üyelik onayları, aylık abonelik faturaları, QR giriş bildirimleri ve aktif etkinlik duyurularını Gmail entegrasyonuyla güvenle yönetin.
            </p>
          </div>

          {/* Google Auth Button or Status */}
          <div className="shrink-0 flex flex-col items-center sm:items-end gap-2">
            {!isGmailAuthenticated ? (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await loginToGmail();
                    showToast('Gmail ile başarıyla giriş yapıldı!');
                  } catch (e) {
                    showToast('Google ile giriş iptal edildi veya hata oluştu.');
                  }
                }}
                className="gsi-material-button inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold shadow-lg transition-all cursor-pointer"
              >
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
                <span>Gmail ile Bağlan & Oturum Aç</span>
              </button>
            ) : (
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20">
                <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
                  {gmailUser?.displayName?.[0] || 'G'}
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-white">{gmailUser?.displayName || 'Google Kullanıcısı'}</p>
                  <p className="text-[10px] text-emerald-400">✓ Gmail Bağlı & Yetkili</p>
                </div>
                <button
                  type="button"
                  onClick={logoutFromGmail}
                  className="ml-3 px-3 py-1.5 bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Çıkış
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'templates'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-brand-orange" />
            <span>Otomasyon Şablonları</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('compose')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'compose'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Send className="w-4 h-4 text-blue-500" />
            <span>Mail Gönder & Oluştur</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              setActiveTab('inbox');
              await loadGmailInbox();
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'inbox'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Mail className="w-4 h-4 text-emerald-500" />
            <span>Gelen Kutusu & Aktif Mailler</span>
          </button>
        </div>

        {/* Tab Content: Templates */}
        {activeTab === 'templates' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-200">
            {/* 1. Membership Registration & Approval */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-100 text-brand-orange flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-slate-900 text-base">
                  Üyelik Kaydı & Onay Bildirimi
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Yeni üye kayıtlarında ve kurumsal pass onaylarında otomatik hoş geldin ve aktivasyon mailleri gönderin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTemplate('membership')}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-brand-orange text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Şablonu Kullan →</span>
              </button>
            </div>

            {/* 2. Monthly Billing & Tracking */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                  <Calendar className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-slate-900 text-base">
                  Aylık Abonelik & Fatura Takibi
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Aylık kullanım özetleri, kota yenileme ve fatura hatırlatmalarını müşterilerinizle mail yoluyla paylaşın.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTemplate('billing')}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-brand-orange text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Şablonu Kullan →</span>
              </button>
            </div>

            {/* 3. QR Check-in notification */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                  <QrCode className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-slate-900 text-base">
                  QR Check-in & Giriş Bildirimi
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Şubelere turnike QR geçişi yapıldığında hem işletme sahibine hem de üyeye anlık giriş/çıkış log mailleri gönderin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTemplate('checkin')}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-brand-orange text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Şablonu Kullan →</span>
              </button>
            </div>

            {/* 4. Active Events & Announcements */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-slate-900 text-base">
                  Aktif Etkinlikler & Duyurular
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Luma topluluk etkinlikleri, workshop ve happy hour davetiyelerini tüm üyelerinize toplu olarak duyurun.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectTemplate('event')}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-brand-orange text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Şablonu Kullan →</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab Content: Compose & Send */}
        {activeTab === 'compose' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Yeni Gmail Mesajı Gönder
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bağlı Gmail hesabınız üzerinden doğrudan güvenli e-posta gönderimi yapın.
                </p>
              </div>
              {!isGmailAuthenticated && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-800 rounded-xl text-xs font-semibold border border-amber-200">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>Önce sağ üstten Gmail ile giriş yapmalısınız</span>
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Alıcı E-Posta Adresi
                </label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="ornek@sirket.com"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  E-Posta Konusu
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Mail konusu..."
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Mesaj İçeriği
                </label>
                <textarea
                  rows={6}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder="Mail metni..."
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange/40 font-sans"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSending || !isGmailAuthenticated}
                  className="px-6 py-3 rounded-xl bg-brand-orange hover:bg-orange-600 disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Send className={`w-4 h-4 ${isSending ? 'animate-pulse' : ''}`} />
                  <span>{isSending ? 'Gönderiliyor...' : 'Gmail ile Gönder'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab Content: Inbox */}
        {activeTab === 'inbox' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Gmail Gelen Kutusu & Bildirimler
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hesabınıza gelen son bildirimler ve etkinlik duyuruları.
                </p>
              </div>
              <button
                type="button"
                onClick={loadGmailInbox}
                disabled={isGmailLoading || !isGmailAuthenticated}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGmailLoading ? 'animate-spin' : ''}`} />
                <span>Yenile</span>
              </button>
            </div>

            {!isGmailAuthenticated ? (
              <div className="text-center py-12 space-y-3">
                <Mail className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-display font-bold text-slate-800 text-base">Gmail Oturumu Gerekli</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Gelen kutunuzu ve bildirimlerinizi görüntülemek için lütfen yukarıdaki butondan Gmail hesabınızla giriş yapın.
                </p>
              </div>
            ) : isGmailLoading ? (
              <div className="text-center py-12 space-y-3">
                <RefreshCw className="w-8 h-8 text-brand-orange animate-spin mx-auto" />
                <p className="text-xs text-slate-500 font-semibold">Mailler yükleniyor...</p>
              </div>
            ) : gmailMessages.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="font-display font-bold text-slate-800 text-base">Gelen Kutunuz Tertemiz</h4>
                <p className="text-xs text-slate-500">Listelenecek yeni bir e-posta bulunamadı.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {gmailMessages.map((msg) => (
                  <div key={msg.id} className="py-3.5 flex items-start justify-between gap-4 hover:bg-slate-50/80 px-3 rounded-xl transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-brand-orange" />
                        <h4 className="font-display font-bold text-slate-900 text-xs">{msg.subject}</h4>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-1">{msg.snippet || 'İçerik özeti yok.'}</p>
                      <p className="text-[10px] text-slate-400">Gönderen: {msg.from} · {msg.date}</p>
                    </div>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded-lg shrink-0">
                      Aktif Mail
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
