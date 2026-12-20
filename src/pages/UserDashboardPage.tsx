import React from 'react';
import {
  User,
  QrCode,
  Coffee,
  Calendar,
  Building,
  Award,
  ArrowRight,
  ExternalLink,
  Zap,
  CheckCircle2,
  Clock,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getPassTierLabel } from '../utils/tierUtils';

export const UserDashboardPage: React.FC = () => {
  const { user, navigateTo, checkedInVenue, activeVenueCheckIns } = useApp();
  const userCheckIns = user ? activeVenueCheckIns.filter((c) => c.userId === user.id) : [];

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-16 flex items-center justify-center">
        <div className="max-w-md w-full mx-auto px-4 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-orange-100 text-brand-orange flex items-center justify-center mx-auto text-2xl font-black">
            L
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Üye Paneline Erişmek İçin Giriş Yapın
          </h2>
          <p className="text-slate-600 text-sm">
            Kalan günlük geçiş haklarınızı, faturalarınızı ve turnike kullanım geçmişinizi görüntülemek için oturum açın.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => navigateTo('auth')}
              className="w-full py-3.5 bg-slate-900 hover:bg-black text-white font-bold text-sm rounded-xl transition-colors shadow-md"
            >
              Giriş Yap / Üye Ol
            </button>
            <button
              onClick={() => navigateTo('pricing')}
              className="w-full py-3 bg-white border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-colors"
            >
              Listco Pass Paketlerini İncele
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header & Team Link */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Canlı Üyelik Oturumu
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Hoş Geldin, {user.name} 👋
            </h1>
            <p className="text-slate-500 text-xs mt-1 flex items-center gap-2">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              <span>{getPassTierLabel(user.membershipTier)}</span>
              <span className="text-slate-300">·</span>
              <strong className="text-slate-800">{user.company}</strong>
            </p>
          </div>

          {/* Corporate / Membership Quick Action */}
          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs self-start lg:self-auto">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
              <Building className="w-4 h-4 text-brand-orange" />
            </div>
            <div className="pr-2">
              <p className="font-display text-xs font-bold text-slate-900">
                {user.company || 'Bireysel Üyelik'}
              </p>
              <button
                type="button"
                onClick={() => navigateTo('checkout')}
                className="text-[11px] text-brand-orange font-semibold hover:underline"
              >
                Kurumsal Ekip Planına Geç →
              </button>
            </div>
          </div>
        </div>

        {/* Hero Grid: Digital Pass Card (Left 7 cols) + Quota stats (Right 5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Holographic Pass Widget */}
          <div className="lg:col-span-7 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-60 h-60 bg-brand-orange/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-orange-400 font-bold block mb-1">
                    DİJİTAL GİRİŞ KARTI
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-bold">listco Pass™</h2>
                  <p className="text-xs text-slate-400 mt-0.5">250+ Şubede Geçerli Anında Turnike Kartı</p>
                </div>
                <div className="w-14 h-14 bg-white p-2 rounded-2xl shadow-lg flex items-center justify-center">
                  <QrCode className="w-full h-full text-slate-950" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">KULLANICI</p>
                  <p className="font-display text-sm font-bold text-white">{user.name}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">YETKİ SEVİYESİ</p>
                  <p className="font-display text-sm font-bold text-brand-orange">PREMIUM ALL-ACCESS</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">DURUM</p>
                  <p className="font-display text-sm font-bold text-emerald-400">AKTİF</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('pass')}
                  className="px-6 py-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold flex items-center gap-2 shadow-md transition-all min-h-[44px]"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  <span>Canlı Turnike Kodunu Aç</span>
                </button>
                <span className="text-xs text-slate-400 font-mono">ID: #MP-829410</span>
              </div>
            </div>
          </div>

          {/* Micro Quota Stats Bento */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Aylık Günlük Pass Kotası
                </span>
                <span className="text-xs font-bold text-slate-900">
                  {user.dailyPassRemaining} / {user.totalDailyQuota} Gün
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-orange rounded-full"
                  style={{
                    width: `${(user.dailyPassRemaining / user.totalDailyQuota) * 100}%`
                  }}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Kalan passleriniz bir sonraki aya devreder. Dilediğiniz şubede kullanabilirsiniz.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-2">
                  <Coffee className="w-5 h-5" />
                </div>
                <div className="font-display text-2xl font-black text-slate-900">
                  {user.coffeeQuotaToday} / 2
                </div>
                <p className="text-xs font-bold text-slate-700">Barista Kahve Hakkı</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Bugün için geçerli</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
                  <Award className="w-5 h-5" />
                </div>
                <div className="font-display text-2xl font-black text-slate-900">
                  {user.communityPoints}
                </div>
                <p className="text-xs font-bold text-slate-700">Topluluk Puanı</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Toplantı kredisine dönüştür</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Check-Ins & History */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Son Turnike Giriş Geçmişi
            </h3>
            <button
              onClick={() => navigateTo('discovery')}
              className="text-xs font-bold text-brand-orange hover:underline"
            >
              Yeni Mekan Keşfet →
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {checkedInVenue || userCheckIns.length > 0 ? (
              userCheckIns.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                      <MapPin className="w-4 h-4 text-brand-orange" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-slate-900">{item.venueName}</h4>
                      <p className="text-slate-500 text-[11px]">
                        {new Date(item.checkInTime).toLocaleString('tr-TR')} · {item.deskNumber || 'Paylaşımlı Masa'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full font-bold text-[11px] bg-emerald-50 text-emerald-800">
                    Aktif Oturum
                  </span>
                </div>
              ))
            ) : (
              <div className="py-8 text-center space-y-2">
                <p className="font-display text-sm font-bold text-slate-800">
                  Henüz kayıtlı bir mekan girişiniz bulunmuyor
                </p>
                <p className="text-xs text-slate-500">
                  Size en yakın çalışma alanını seçip QR kodunuzla giriş yaptığınızda kayıtlarınız burada listelenir.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('discovery')}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors"
                >
                  <span>Mekanları Keşfet</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
