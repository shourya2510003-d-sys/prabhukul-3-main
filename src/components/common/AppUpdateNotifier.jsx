import React, { useState, useEffect } from 'react';
import { Download, Sparkles, X, ArrowUpCircle, ShieldCheck } from 'lucide-react';
import { subscribeAppUpdates } from '../../services/appUpdateService';

export default function AppUpdateNotifier() {
  const [updateInfo, setUpdateInfo] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const unsub = subscribeAppUpdates((info) => {
      if (info && info.hasUpdate) {
        setUpdateInfo(info);
      } else {
        setUpdateInfo(null);
      }
    });

    return () => unsub();
  }, []);

  if (!updateInfo || !updateInfo.hasUpdate) return null;

  // If user dismissed non-forced update in this session, don't show full modal, show discreet pill
  if (dismissed && !updateInfo.forceUpdate) {
    return (
      <div className="fixed top-20 right-4 z-50">
        <button
          onClick={() => setDismissed(false)}
          className="flex items-center gap-2 bg-[#8D1B1C] text-white px-3.5 py-2 rounded-full shadow-xl border border-[#E6B747]/60 text-xs font-bold animate-pulse hover:scale-105 transition-all"
        >
          <ArrowUpCircle className="w-4 h-4 text-[#E6B747]" />
          <span>New Update v{updateInfo.latestVersion}</span>
        </button>
      </div>
    );
  }

  const handleDownload = () => {
    setDownloading(true);
    // Direct open APK download URL
    if (updateInfo.apkDownloadUrl) {
      window.open(updateInfo.apkDownloadUrl, '_system');
    }
    setTimeout(() => setDownloading(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-[#D4A64A]/30 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-[#8D1B1C] via-[#6B1415] to-[#3E0F12] text-white p-5 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
                <Sparkles className="w-5 h-5 text-[#E6B747]" />
              </div>
              <div>
                <span className="text-[10px] tracking-widest uppercase font-bold text-[#E6B747]">Auto-Update Available</span>
                <h3 className="text-lg font-serif font-extrabold leading-tight">Prabhukul v{updateInfo.latestVersion}</h3>
              </div>
            </div>

            {!updateInfo.forceUpdate && (
              <button
                onClick={() => setDismissed(true)}
                className="text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
                aria-label="Dismiss update"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Update Content */}
        <div className="p-6 space-y-4 text-left">
          <div className="bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DDD0]">
            <p className="text-[11px] font-bold text-[#8D1B1C] uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              What's New in this Version:
            </p>
            <p className="text-xs text-stone-700 whitespace-pre-line leading-relaxed">
              {updateInfo.releaseNotes}
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-500 px-1">
            <span>Installed: v{updateInfo.currentVersion}</span>
            <span className="font-bold text-[#8D1B1C]">Latest: v{updateInfo.latestVersion}</span>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex-1 flex items-center justify-center gap-2 bg-[#8D1B1C] hover:bg-[#721516] text-[#FAF6F0] font-bold py-3.5 px-5 rounded-2xl text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-75"
            >
              <Download className="w-4 h-4 text-[#E6B747]" />
              <span>{downloading ? 'Downloading Update...' : 'Install Update Now'}</span>
            </button>

            {!updateInfo.forceUpdate && (
              <button
                onClick={() => setDismissed(true)}
                className="px-4 py-3 rounded-2xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition-colors"
              >
                Remind Later
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
