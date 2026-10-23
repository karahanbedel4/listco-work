import React, { useState } from 'react';
import {
  Building2,
  Zap,
  Users,
  DollarSign,
  TrendingUp,
  Sliders,
  Sparkles,
  ShieldCheck,
  Clock,
  CheckCircle2,
  X,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { updateVenueCapacity } from '../services/firebase';

export const PartnerDashboardPage: React.FC = () => {
  const { showToast, navigateTo } = useApp();

  const [availableDesks, setAvailableDesks] = useState<number>(14);
  const [isTurnstileActive, setIsTurnstileActive] = useState<boolean>(true);
  const [capacityModalOpen, setCapacityModalOpen] = useState<boolean>(false);
  const [dealModalOpen, setDealModalOpen] = useState<boolean>(false);

  // New Deal state
  const [dealDiscount, setDealDiscount] = useState<number>(40);
  const [dealDurationHours, setDealDurationHours] = useState<number>(4);

  const handleUpdateCapacity = () => {
    setCapacityModalOpen(false);
    updateVenueCapacity('venue_workinton_levent_199', availableDesks);
    showToast(`Şube anlık boş masa kapasitesi (${availableDesks} masa) güncellendi ve Firestore senkronize edildi.`);
  };

  const handlePublishDeal = () => {
    setDealModalOpen(false);
    showToast(`🔥 Flaş fırsat yayınlandı! %${dealDiscount} indirim ${dealDurationHours} saat boyunca geçerli.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header & Operational Status */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                YÖNETİLEN ŞUBE:
              </span>
              <select className="bg-white border border-slate-200 px-3 py-1 rounded-lg text-xs font-bold text-slate-900 focus:outline-none">
                <option>Workinton Levent 199 (Ana Şube)</option>
                <option>Kolektif Maslak No:1</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200/60">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>Şube Açık · Turnike API Bağlı</span>
                <span className="text-[10px] text-emerald-900 font-mono bg-emerald-100 px-1.5 py-0.5 rounded">
                  Ping: 18ms
                </span>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                Kapasite: {availableDesks} / 45 Boş Masa
              </span>
            </div>
          </div>

          {/* Quick Operational Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setCapacityModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors min-h-[44px]"
            >
              <Sliders className="w-4 h-4 text-slate-500" />
              <span>Anlık Kapasiteyi Güncelle</span>
            </button>
            <button
              onClick={() => setDealModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm hover:shadow transition-colors min-h-[44px]"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>+ Sıcak Fırsat Yayınla</span>
            </button>
          </div>
        </div>

        {/* Financial & Operational KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Bu Ayki Hak Ediş</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">₺148.600</div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Geçen aya göre +%18 artış</span>
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Tekil MultiPass Geçişi</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">1.284</div>
            <p className="text-[11px] text-slate-500 mt-1">Giriş başına sabit ₺115 net</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Ortalama Doluluk</span>
              <TrendingUp className="w-4 h-4 text-brand-orange" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">%68.4</div>
            <p className="text-[11px] text-slate-500 mt-1">Oto kapatma eşiği: %85</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Üye Memnuniyet Puanı</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">4.92 / 5</div>
            <p className="text-[11px] text-slate-500 mt-1">324 doğrulanmış oy</p>
          </div>
        </div>

        {/* Live Turnstile Stream & Check-ins */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="font-display text-lg font-bold text-slate-900">
                Canlı Turnike Geçiş Akışı (Realtime Logs)
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">Canlı Bağlantı: SSE OK</span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {[
              {
                name: 'Emre Yılmaz',
                company: 'TechVentures A.Ş.',
                time: '12 sn önce',
                gate: 'Turnike 01 (Ana Giriş)',
                status: 'Geçiş İzni Verildi',
                type: 'Premium Pass'
              },
              {
                name: 'Zeynep Aktaş',
                company: 'Getir',
                time: '4 dk önce',
                gate: 'Turnike 02',
                status: 'Geçiş İzni Verildi',
                type: 'Standart Pass'
              },
              {
                name: 'Canberk Öz',
                company: 'Bireysel Freelancer',
                time: '18 dk önce',
                gate: 'Turnike 01',
                status: 'Geçiş İzni Verildi',
                type: 'Flexi Pass'
              },
              {
                name: 'Murat Yalçın',
                company: 'Peak Games',
                time: '34 dk önce',
                gate: 'Toplantı Odası B',
                status: 'Rezervasyon Girişi',
                type: 'Saatlik Oda'
              }
            ].map((log, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                    {log.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-slate-900">{log.name}</h4>
                    <p className="text-slate-500 text-[11px]">{log.company} · {log.gate}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <span className="text-slate-400 font-mono text-[11px]">{log.time}</span>
                  <span className="px-2.5 py-1 rounded-full font-bold text-[11px] bg-emerald-50 text-emerald-800">
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal: Update Capacity */}
        {capacityModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-display font-bold text-slate-900 text-sm">
                  Anlık Masa Kapasitesini Ayarla
                </h4>
                <button
                  onClick={() => setCapacityModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>Mevcut Boş Hot-Desk:</span>
                    <span className="text-brand-orange">{availableDesks} Masa</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="45"
                    value={availableDesks}
                    onChange={(e) => setAvailableDesks(Number(e.target.value))}
                    className="w-full accent-brand-orange cursor-pointer"
                  />
                </div>

                <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-xs cursor-pointer">
                  <span>Turnike Otomatik Geçişi Açık</span>
                  <input
                    type="checkbox"
                    checked={isTurnstileActive}
                    onChange={(e) => setIsTurnstileActive(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleUpdateCapacity}
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-black transition-colors"
                >
                  Kaydet ve Güncelle
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Publish Flash Deal */}
        {dealModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-display font-bold text-slate-900 text-sm">
                  Sıcak Fırsat (Flash Deal) Başlat
                </h4>
                <button
                  onClick={() => setDealModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">İndirim Oranı (%)</label>
                  <select
                    value={dealDiscount}
                    onChange={(e) => setDealDiscount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value={20}>%20 İndirim</option>
                    <option value={30}>%30 İndirim</option>
                    <option value={40}>%40 İndirim (Önerilen - Yüksek İlgi)</option>
                    <option value={50}>%50 Yarı Yarıya Fırsat</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Fırsat Geçerlilik Süresi</label>
                  <select
                    value={dealDurationHours}
                    onChange={(e) => setDealDurationHours(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  >
                    <option value={2}>2 Saat (Son Dakika Masalar)</option>
                    <option value={4}>4 Saat</option>
                    <option value={8}>Bugün Mesai Bitimine Kadar</option>
                  </select>
                </div>

                <p className="text-[11px] text-slate-500">
                  * Fırsat listco.work ana sayfasında ve yakınlardaki üyelere push bildirim olarak gösterilir.
                </p>

                <button
                  type="button"
                  onClick={handlePublishDeal}
                  className="w-full py-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-bold text-xs transition-colors shadow-md"
                >
                  Fırsatı Anında Yayına Al
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
