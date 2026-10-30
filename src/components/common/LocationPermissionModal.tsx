import React from 'react';
import { MapPin, X, ShieldCheck } from 'lucide-react';

interface LocationPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAllow: (mode: 'always' | 'once') => void;
}

export const LocationPermissionModal: React.FC<LocationPermissionModalProps> = ({
  isOpen,
  onClose,
  onAllow
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 text-white w-full max-w-md rounded-3xl border border-slate-700 shadow-2xl p-6 relative space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition-colors"
          aria-label="Kapat"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with Google Maps style prompt */}
        <div className="space-y-2 pr-6">
          <div className="w-12 h-12 rounded-2xl bg-brand-orange/20 text-brand-orange flex items-center justify-center border border-brand-orange/30">
            <MapPin className="w-6 h-6 animate-bounce" />
          </div>
          <h3 className="font-display text-lg font-extrabold text-white tracking-tight">
            www.listco.work şunu yapmak istiyor:
          </h3>
          <p className="text-sm text-slate-300 font-medium flex items-center gap-2 pt-1">
            <span className="w-2 h-2 rounded-full bg-brand-orange" />
            <span>Konumunuzu bilme ve size en yakın coworking şubelerini listeleme</span>
          </p>
        </div>

        {/* Security badge */}
        <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700 flex items-center gap-2.5 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Konum bilginiz yalnızca size en yakın 250+ şubeyi sıralamak için kullanılır ve asla üçüncü taraflarla paylaşılmaz.</span>
        </div>

        {/* Action Buttons (Google Maps style) */}
        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={() => onAllow('always')}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-display text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Siteyi ziyaret ederken izin ver</span>
          </button>
          <button
            type="button"
            onClick={() => onAllow('once')}
            className="w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-[0.99] text-slate-200 font-display text-xs font-bold transition-all border border-slate-600 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Bu defalık izin ver</span>
          </button>
        </div>
      </div>
    </div>
  );
};
