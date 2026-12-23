import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Crown,
  MapPin
} from 'lucide-react';
import { Venue, VenuePassTier, OfficeCompany } from '../types';
import { bulkImportVenuesToFirestore } from '../services/firebase';

interface BulkVenueImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingVenues: Venue[];
  companies: OfficeCompany[];
  importedBy: string;
  onImportComplete: (summary: { insertedCount: number; skippedCount: number }) => void;
}

interface ParsedImportRow {
  venue: Venue;
  isDuplicate: boolean;
  duplicateReason?: string;
}

const DEFAULT_OFFICE_IMAGES = [
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80'
];

const CSV_TEMPLATE_CONTENT = [
  'name,brand,city,district,address,lat,lng,tier,dailyQuota,hourlyMeetingPrice',
  '"Workinton İstinye Park","Workinton","İstanbul","Sarıyer","Pınar Mah. Katar Cad. No:11, Sarıyer / İstanbul",41.1104,29.0336,"Plus",24,450',
  '"Kamara Üsküdar","Kamara","İstanbul","Üsküdar","Mimar Sinan Mah. Hakimiyeti Milliye Cad. No:42, Üsküdar / İstanbul",41.0246,29.0154,"Standart",18,340'
].join('\n');

function slugifyTurkish(text: string): string {
  return text
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeTierValue(raw: unknown): VenuePassTier {
  const v = String(raw || '').trim().toLowerCase();
  if (v === 'pro' || v === 'premium' || v === 'executive') return 'pro';
  if (v === 'plus') return 'plus';
  return 'standart';
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsvText(rawText: string): Record<string, string>[] {
  const cleaned = rawText.replace(/^\uFEFF/, '').trim();
  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headerLine = lines[0];
  const commaCount = (headerLine.match(/,/g) || []).length;
  const semiCount = (headerLine.match(/;/g) || []).length;
  const delimiter = semiCount > commaCount ? ';' : ',';

  const headers = parseCsvLine(headerLine, delimiter).map((h) => h.replace(/^"|"$/g, '').trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i], delimiter);
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = (cols[idx] || '').replace(/^"|"$/g, '').trim();
    });
    rows.push(record);
  }
  return rows;
}

function pickField(row: Record<string, unknown>, keys: string[]): string {
  const lowerMap = new Map<string, unknown>();
  Object.entries(row).forEach(([k, v]) => lowerMap.set(k.trim().toLowerCase(), v));
  for (const k of keys) {
    const val = lowerMap.get(k.toLowerCase());
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }
  }
  return '';
}

function defaultCityCoords(city: string): { lat: number; lng: number } {
  const c = city.toLowerCase();
  if (c.includes('ankara')) return { lat: 39.9208, lng: 32.8541 };
  if (c.includes('izmir')) return { lat: 38.4237, lng: 27.1428 };
  if (c.includes('bursa')) return { lat: 40.2085, lng: 28.996 };
  if (c.includes('antalya')) return { lat: 36.8969, lng: 30.7133 };
  if (c.includes('muğla') || c.includes('mugla') || c.includes('bodrum')) return { lat: 37.0344, lng: 27.4305 };
  if (c.includes('adana')) return { lat: 37.0, lng: 35.3213 };
  if (c.includes('gaziantep')) return { lat: 37.0662, lng: 37.3833 };
  return { lat: 41.0782, lng: 29.0125 };
}

export const BulkVenueImportModal: React.FC<BulkVenueImportModalProps> = ({
  isOpen,
  onClose,
  existingVenues,
  companies,
  importedBy,
  onImportComplete
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<ParsedImportRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    insertedCount: number;
    skippedCount: number;
    failedCount: number;
  } | null>(null);

  if (!isOpen) return null;

  const handleDownloadSampleCsv = () => {
    const blob = new Blob(['\uFEFF' + CSV_TEMPLATE_CONTENT], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'listco-sube-sablonu.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const buildParsedRows = (rawItems: Record<string, unknown>[]): ParsedImportRow[] => {
    const existingIds = new Set(existingVenues.map((v) => v.id));
    const existingSlugs = new Set(existingVenues.map((v) => (v.slug || '').toLowerCase()));
    const seenBatchIds = new Set<string>();
    const results: ParsedImportRow[] = [];

    rawItems.forEach((raw, idx) => {
      const name = pickField(raw, ['name', 'title', 'venue_name', 'sube_adi', 'şube adı']);
      if (!name) return;

      const brand =
        pickField(raw, ['brand', 'brandName', 'company', 'marka']) ||
        name.split(' ')[0] ||
        'Listco Partner';
      const city = pickField(raw, ['city', 'il', 'state']) || 'İstanbul';
      const district = pickField(raw, ['district', 'ilce', 'ilçe', 'borough', 'neighborhood']) || 'Merkez';
      const address =
        pickField(raw, ['address', 'full_address', 'street', 'adres']) ||
        `${district}, ${city}`;

      const fallbackCoords = defaultCityCoords(city);
      const rawLat = Number(String(pickField(raw, ['lat', 'latitude', 'enlem'])).replace(',', '.'));
      const rawLng = Number(String(pickField(raw, ['lng', 'lon', 'longitude', 'boylam'])).replace(',', '.'));
      const lat = Number.isFinite(rawLat) && rawLat > 34 && rawLat < 43 ? rawLat : fallbackCoords.lat;
      const lng = Number.isFinite(rawLng) && rawLng > 25 && rawLng < 46 ? rawLng : fallbackCoords.lng;

      const tier = normalizeTierValue(pickField(raw, ['tier', 'passTier', 'passTierRequired', 'katman']));
      const rawQuota = Number(pickField(raw, ['dailyQuota', 'dailyPassQuota', 'quota', 'kota']));
      const dailyPassQuota = Number.isFinite(rawQuota) && rawQuota > 0 ? Math.round(rawQuota) : 20;
      const totalHotDesks = Math.max(dailyPassQuota + 10, 32);
      const availableHotDesks = Math.max(8, Math.round(totalHotDesks * 0.4));

      const rawHourly = Number(pickField(raw, ['hourlyMeetingPrice', 'meetingPrice', 'toplantiFiyati']));
      const hourlyMeetingPrice =
        Number.isFinite(rawHourly) && rawHourly > 0
          ? Math.round(rawHourly)
          : tier === 'pro'
            ? 540
            : tier === 'plus'
              ? 430
              : 340;

      const rawSlug = pickField(raw, ['slug']);
      const slug = slugifyTurkish(rawSlug || name) || `sube-${idx + 1}`;
      const rawId = pickField(raw, ['id']);
      const id = rawId
        ? rawId.replace(/[^a-zA-Z0-9_-]/g, '_')
        : `venue_${slug.replace(/-/g, '_')}`;

      const matchedComp = companies.find(
        (c) =>
          c.name.toLowerCase() === brand.toLowerCase() ||
          c.name.toLowerCase().includes(brand.toLowerCase())
      );

      const coverImage =
        pickField(raw, ['coverImage', 'photo', 'image', 'imageUrl']) ||
        DEFAULT_OFFICE_IMAGES[idx % DEFAULT_OFFICE_IMAGES.length];

      const xPercent = Math.min(88, Math.max(12, Math.round(((lng - 26.0) / (44.5 - 26.0)) * 76 + 12)));
      const yPercent = Math.min(85, Math.max(15, Math.round(((42.1 - lat) / (42.1 - 36.0)) * 70 + 15)));

      const dailyGuestPrice = tier === 'pro' ? 600 : tier === 'plus' ? 480 : 390;
      const monthlyReadyOfficePrice = tier === 'pro' ? 50000 : tier === 'plus' ? 40000 : 29000;
      const monthlyVirtualOfficePrice = tier === 'pro' ? 3400 : tier === 'plus' ? 2500 : 1850;

      const venue: Venue = {
        id,
        slug,
        name,
        companyId: matchedComp?.id || `comp_${slugifyTurkish(brand).replace(/-/g, '_')}`,
        brandName: brand,
        description:
          pickField(raw, ['description', 'aciklama']) ||
          `${district}, ${city} lokasyonunda yüksek hızlı fiber Wi-Fi, sessiz çalışma alanları ve toplantı odaları sunan modern ortak çalışma merkezi.`,
        city,
        district,
        isPopularHub: true,
        supportedModels: ['listco_pass', 'private_office', 'meeting_room', 'virtual_office'],
        status: 'active',
        address,
        shortLocation: `${district} · ${city}`,
        rating: 4.85,
        reviewCount: 40,
        verifiedPartner: true,
        availableHotDesks,
        totalHotDesks,
        dailyPassQuota,
        currentOccupancyRate: Math.round(((totalHotDesks - availableHotDesks) / totalHotDesks) * 100),
        passTier: tier,
        passTierRequired: tier,
        instantTurnstileAccess: true,
        metroDistanceText: `${district} Merkezi Ulaşım`,
        coverImage,
        galleryImages: [coverImage],
        perks: [
          'Yüksek Hızlı Fiber Wi-Fi',
          'Sessiz Çalışma Alanı',
          'Listco Pass Geçerli',
          'Barista Kahve & Çay İkramı'
        ],
        hourlyMeetingPrice,
        dailyGuestPrice,
        monthlyReadyOfficePrice,
        monthlyVirtualOfficePrice,
        coordinates: { lat, lng, xPercent, yPercent },
        openHours: pickField(raw, ['openHours', 'hours', 'calismaSaatleri']) || '08:30 - 21:00 (Hafta İçi)',
        features: {
          baristaCoffee: true,
          highSpeedFiber: true,
          quietBooths: true,
          parking: true,
          terrace: tier === 'pro',
          lounge: true
        },
        subUnits: [
          {
            id: `sub_${id}_hotdesk`,
            name: `${name} Paylaşımlı Masa`,
            type: 'hotdesk',
            capacity: totalHotDesks,
            dailyPrice: dailyGuestPrice,
            includedInPass: true,
            passTypes:
              tier === 'pro'
                ? ['pro']
                : tier === 'plus'
                  ? ['plus', 'pro']
                  : ['standart', 'plus', 'pro', 'nomad'],
            features: ['Yüksek Hızlı Fiber Wi-Fi', 'Sessiz Çalışma Alanı', 'Listco Pass Geçerli'],
            imageUrl: coverImage
          },
          {
            id: `sub_${id}_meeting`,
            name: 'Akustik Toplantı Odası',
            type: 'meeting',
            capacity: 8,
            hourlyPrice: hourlyMeetingPrice,
            dailyPrice: hourlyMeetingPrice * 6,
            includedInPass: true,
            passTypes: ['plus', 'pro'],
            features: ['Sunum Ekranı', 'Whiteboard', 'İkram'],
            imageUrl: coverImage
          }
        ],
        reviews: []
      };

      let isDuplicate = false;
      let duplicateReason: string | undefined;
      if (existingIds.has(id) || existingSlugs.has(slug)) {
        isDuplicate = true;
        duplicateReason = 'Firestore’da mevcut (korunur)';
      } else if (seenBatchIds.has(id)) {
        isDuplicate = true;
        duplicateReason = 'Dosya içi tekrar';
      } else {
        seenBatchIds.add(id);
      }

      results.push({ venue, isDuplicate, duplicateReason });
    });

    return results;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParseError(null);
    setImportResult(null);
    setFileName(file.name);

    try {
      const text = await file.text();
      let rawRecords: Record<string, unknown>[] = [];

      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          rawRecords = parsed.filter((item): item is Record<string, unknown> => !!item && typeof item === 'object');
        } else if (parsed && Array.isArray(parsed.venues)) {
          rawRecords = parsed.venues;
        } else {
          setParseError('JSON dosyası bir şube dizisi (array) veya { "venues": [...] } yapısında olmalıdır.');
          setParsedRows([]);
          return;
        }
      } else {
        rawRecords = parseCsvText(text);
      }

      const rows = buildParsedRows(rawRecords);
      if (rows.length === 0) {
        setParseError('Dosyada geçerli şube satırı bulunamadı. Lütfen örnek CSV şablonu başlıklarını kontrol edin.');
        setParsedRows([]);
        return;
      }

      setParsedRows(rows);
    } catch (err) {
      setParseError(
        `Dosya ayrıştırılırken hata oluştu: ${err instanceof Error ? err.message : 'Geçersiz dosya formatı'}`
      );
      setParsedRows([]);
    }
  };

  const newRowsCount = parsedRows.filter((r) => !r.isDuplicate).length;
  const duplicateRowsCount = parsedRows.filter((r) => r.isDuplicate).length;

  const handleConfirmImport = async () => {
    const newVenues = parsedRows.filter((r) => !r.isDuplicate).map((r) => r.venue);
    if (newVenues.length === 0) return;

    setIsImporting(true);
    setParseError(null);
    try {
      const res = await bulkImportVenuesToFirestore(newVenues, importedBy);
      if (!res.success) {
        setParseError(res.error || 'Firestore aktarımı sırasında yetki veya bağlantı hatası oluştu.');
        return;
      }
      setImportResult({
        insertedCount: res.insertedCount,
        skippedCount: res.skippedCount + duplicateRowsCount,
        failedCount: res.failedCount
      });
      onImportComplete({
        insertedCount: res.insertedCount,
        skippedCount: res.skippedCount + duplicateRowsCount
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleResetAndClose = () => {
    setFileName('');
    setParsedRows([]);
    setParseError(null);
    setImportResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-600/20 border border-orange-500/40 text-orange-400 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">
                Toplu Şube İçe Aktar (CSV / JSON)
              </h2>
              <p className="text-xs text-slate-400">
                Outscraper, Google Maps veya Excel şablonundan şubeleri önizleyip mevcut kayıtları ezmeden Firestore&apos;a aktarın.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Template Download & File Picker Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            <div className="md:col-span-8 bg-slate-800/80 border-2 border-dashed border-slate-600 hover:border-orange-500 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-slate-900 text-orange-400 flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    {fileName || 'CSV veya JSON Dosyası Seçin'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Desteklenen sütunlar: name, brand, city, district, address, lat, lng, tier, dailyQuota, hourlyMeetingPrice
                  </p>
                </div>
              </div>

              <label className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0">
                <span>Dosya Seç</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="md:col-span-4 bg-slate-800/60 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-200">Örnek CSV Şablonu</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Excel uyumlu UTF-8 başlık yapısını indirin.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Örnek CSV İndir</span>
              </button>
            </div>
          </div>

          {parseError && (
            <div className="p-4 rounded-2xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{parseError}</span>
            </div>
          )}

          {importResult && (
            <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-xs flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-emerald-300">
                  Firestore Toplu Aktarımı Tamamlandı
                </p>
                <p className="mt-0.5">
                  <strong>{importResult.insertedCount}</strong> yeni şube eklendi ·{' '}
                  <strong>{importResult.skippedCount}</strong> mevcut şube korunarak atlandı
                  {importResult.failedCount > 0 ? ` · ${importResult.failedCount} hata` : ''}.
                </p>
              </div>
            </div>
          )}

          {/* Preview Summary & Table */}
          {parsedRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200 font-bold">
                    Toplam: {parsedRows.length} satır
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 font-bold">
                    Yeni Eklenecek: {newRowsCount}
                  </span>
                  {duplicateRowsCount > 0 && (
                    <span className="px-3 py-1 rounded-full bg-amber-950 border border-amber-700 text-amber-300 font-bold">
                      Mevcut (Atlanacak): {duplicateRowsCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400">
                  Mevcut şube ID / slug kayıtları asla ezilmez (`!existingIds.has(id)`).
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="max-h-72 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="sticky top-0 bg-slate-900 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Şube & Marka</th>
                        <th className="py-3 px-3">İl / İlçe</th>
                        <th className="py-3 px-3">Katman</th>
                        <th className="py-3 px-3">Koordinat</th>
                        <th className="py-3 px-3">Kota / Toplantı</th>
                        <th className="py-3 px-4 text-right">Durum</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {parsedRows.map(({ venue, isDuplicate, duplicateReason }, idx) => (
                        <tr
                          key={`${venue.id}_${idx}`}
                          className={isDuplicate ? 'bg-slate-900/50 opacity-65' : 'hover:bg-slate-800/40'}
                        >
                          <td className="py-3 px-4">
                            <p className="font-bold text-white">{venue.name}</p>
                            <p className="text-[10px] text-slate-400">
                              {venue.brandName} · <span className="font-mono">/mekan/{venue.slug}</span>
                            </p>
                          </td>
                          <td className="py-3 px-3 text-slate-200">
                            <span className="font-semibold">{venue.city}</span>
                            <span className="block text-[10px] text-slate-400">{venue.district}</span>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                venue.passTier === 'pro'
                                  ? 'bg-amber-400/15 text-amber-300 border border-amber-400/40'
                                  : venue.passTier === 'plus'
                                    ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                                    : 'bg-slate-700 text-slate-200 border border-slate-600'
                              }`}
                            >
                              {venue.passTier === 'pro' && <Crown className="w-2.5 h-2.5" />}
                              {venue.passTier}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-[10px] text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-500" />
                              {venue.coordinates.lat.toFixed(4)}, {venue.coordinates.lng.toFixed(4)}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-300">
                            {venue.dailyPassQuota} kota · ₺{venue.hourlyMeetingPrice}/sa
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isDuplicate ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-bold">
                                {duplicateReason || 'Atlanacak'}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold">
                                Eklenecek
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleResetAndClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            Kapat
          </button>

          <button
            type="button"
            disabled={isImporting || newRowsCount === 0}
            onClick={handleConfirmImport}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-display text-xs font-extrabold transition-colors flex items-center gap-2 shadow-md cursor-pointer"
          >
            {isImporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Firestore&apos;a Aktarılıyor...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Firestore&apos;a Aktar ({newRowsCount} Yeni Şube)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
