import React, { useState, useEffect, useRef } from 'react';
import { Save, Check, AlertCircle, Eye, EyeOff, Truck, Smartphone, UploadCloud, Radio, Download, Database, RotateCcw, Clock, ShieldCheck } from 'lucide-react';
import { getAdminSettings, saveAdminSettings } from '../../services/db';
import { fetchCurrentCloudRelease, publishAppUpdate, CURRENT_APP_VERSION, CURRENT_APP_BUILD } from '../../services/appUpdateService';
import { createFullBackup, downloadBackupFile, restoreFullBackup, fetchCloudBackups, restoreFromCloudSnapshot } from '../../services/backupService';

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // App Auto-Update Broadcast State
  const [appRelease, setAppRelease] = useState({
    latestVersion: CURRENT_APP_VERSION,
    latestBuildNumber: CURRENT_APP_BUILD + 1,
    releaseNotes: 'Performance improvements, updated pricing and faster checkout.',
    apkDownloadUrl: 'https://prabhukul.com/download/app.apk',
    forceUpdate: false,
  });
  const [publishingUpdate, setPublishingUpdate] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState('');

  // Backup & Restore State
  const [backupLoading, setBackupLoading] = useState(false);
  const [backupSuccess, setBackupSuccess] = useState('');
  const [cloudBackups, setCloudBackups] = useState([]);
  const [loadingBackups, setLoadingBackups] = useState(false);
  const restoreFileInputRef = useRef(null);

  useEffect(() => {
    setSettings(getAdminSettings());
    fetchCurrentCloudRelease().then((rel) => {
      if (rel) {
        setAppRelease({
          latestVersion: rel.latestVersion || CURRENT_APP_VERSION,
          latestBuildNumber: rel.latestBuildNumber || (CURRENT_APP_BUILD + 1),
          releaseNotes: rel.releaseNotes || 'Performance improvements and bug fixes.',
          apkDownloadUrl: rel.apkDownloadUrl || 'https://prabhukul.com/download/app.apk',
          forceUpdate: Boolean(rel.forceUpdate),
        });
      }
    });
    loadCloudBackupsList();
  }, []);

  const loadCloudBackupsList = async () => {
    setLoadingBackups(true);
    try {
      const list = await fetchCloudBackups(6);
      setCloudBackups(list);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoadingBackups(false);
    }
  };

  const handleCreateAndDownloadBackup = async () => {
    setBackupLoading(true);
    setBackupSuccess('');
    setError('');
    try {
      const backup = await createFullBackup('Manual Admin Backup');
      downloadBackupFile(backup);
      setBackupSuccess('Complete backup snapshot generated, saved to Cloud & downloaded to your PC!');
      await loadCloudBackupsList();
      setTimeout(() => setBackupSuccess(''), 5000);
    } catch (err) {
      setError('Failed creating backup: ' + err.message);
    } finally {
      setBackupLoading(false);
    }
  };

  const handleFileRestore = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!window.confirm(`Kya aap sach me "${file.name}" se website restore karna chahte hain? Sabhi products aur homepage settings replace ho jayenge.`)) {
      if (restoreFileInputRef.current) restoreFileInputRef.current.value = '';
      return;
    }

    setBackupLoading(true);
    setBackupSuccess('');
    setError('');

    try {
      const text = await file.text();
      const json = JSON.parse(text);
      await restoreFullBackup(json);
      setBackupSuccess(`Website successfully restored from "${file.name}"! Saare products aur settings load ho gaye.`);
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err) {
      setError('Restore failed: ' + err.message);
    } finally {
      setBackupLoading(false);
      if (restoreFileInputRef.current) restoreFileInputRef.current.value = '';
    }
  };

  const handleCloudRestore = async (snap) => {
    const timeStr = new Date(snap.timestamp).toLocaleString();
    if (!window.confirm(`Kya aap "${snap.label || 'Snapshot'}" (${timeStr}) se website restore karna chahte hain?`)) {
      return;
    }

    setBackupLoading(true);
    setBackupSuccess('');
    setError('');

    try {
      await restoreFromCloudSnapshot(snap);
      setBackupSuccess('Website successfully restored from Cloud snapshot!');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err) {
      setError('Cloud restore failed: ' + err.message);
    } finally {
      setBackupLoading(false);
    }
  };

  const handleBroadcastUpdate = async (e) => {
    e.preventDefault();
    setPublishingUpdate(true);
    setUpdateSuccess('');
    setError('');

    try {
      await publishAppUpdate(appRelease);
      setUpdateSuccess(`Version ${appRelease.latestVersion} update broadcasted live! Sabhi installed apps mein popup dikhayi dega.`);
      setTimeout(() => setUpdateSuccess(''), 5000);
    } catch (err) {
      setError('App update broadcast failed: ' + err.message);
    } finally {
      setPublishingUpdate(false);
    }
  };

  if (!settings) return <div className="text-gray-500">Loading global configurations...</div>;

  const handleFieldChange = (field, val) => {
    setSettings({ ...settings, [field]: val });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setError('');

    if (!settings.adminUsername.trim() || !settings.adminPassword.trim()) {
      setError('Credentials fields cannot be left blank.');
      return;
    }

    try {
      saveAdminSettings(settings);
      setSuccess('Settings updated successfully. Admin credentials modified.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to save settings: ' + err.message);
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Head */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E8DDD0] p-6 shadow-sm rounded-sm">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#2D0B0C] uppercase tracking-wider">Website Global Settings</h2>
          <p className="font-sans text-[12px] text-[#5C534E] mt-1">Configure admin logins, global titles, and cache configurations.</p>
        </div>
      </div>

      {/* Success/Error Alerts */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 p-4 text-[12px] flex items-center gap-2.5 rounded-sm">
          <Check className="w-4.5 h-4.5 text-green-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 text-[12px] flex items-center gap-2.5 rounded-sm">
          <AlertCircle className="w-4.5 h-4.5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white border border-[#E8DDD0] shadow-sm rounded-sm p-6">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            
            {/* Admin profile fields */}
            <div className="space-y-4">
              <h3 className="font-serif text-md font-bold text-[#2D0B0C] border-b border-[#FAF6F0] pb-2">Administrative Profile</h3>
              
              {/* Admin Avatar DP Upload */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Admin Profile Picture (DP)</label>
                <div className="flex items-center gap-3 pt-1">
                  <div className="w-14 h-14 rounded-full border-2 border-[#D4A64A]/50 bg-stone-100 overflow-hidden flex items-center justify-center shrink-0">
                    {settings.adminAvatar ? (
                      <img src={settings.adminAvatar} alt="Admin DP" className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-bold text-[#1A73E8] text-lg">A</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          handleFieldChange('adminAvatar', reader.result);
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="text-xs text-gray-500 file:mr-2.5 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#8D1B1C] file:text-white hover:file:bg-[#6c1415] file:cursor-pointer"
                    />
                    {settings.adminAvatar && (
                      <button
                        type="button"
                        onClick={() => handleFieldChange('adminAvatar', '')}
                        className="text-[11px] text-rose-600 hover:underline mt-1 block"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Admin Username *</label>
                <input
                  type="text"
                  required
                  value={settings.adminUsername || ''}
                  onChange={(e) => handleFieldChange('adminUsername', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Admin Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={settings.adminPassword || ''}
                    onChange={(e) => handleFieldChange('adminPassword', e.target.value)}
                    className="w-full border border-[#D4A64A]/30 pl-3 pr-10 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#3E0F12]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Cloudinary Integration */}
            <div className="space-y-4">
              <h3 className="font-serif text-md font-bold text-[#2D0B0C] border-b border-[#FAF6F0] pb-2">Cloudinary Video Upload</h3>
              
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Cloud Name</label>
                <input
                  type="text"
                  placeholder="e.g. dxyz123"
                  value={settings.cloudinaryCloudName || ''}
                  onChange={(e) => handleFieldChange('cloudinaryCloudName', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Upload Preset (Unsigned)</label>
                <input
                  type="text"
                  placeholder="e.g. prabhukul_preset"
                  value={settings.cloudinaryUploadPreset || ''}
                  onChange={(e) => handleFieldChange('cloudinaryUploadPreset', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>
            </div>

            {/* Admin Notifications & WhatsApp Alert Config */}
            <div className="space-y-4">
              <h3 className="font-serif text-md font-bold text-[#2D0B0C] border-b border-[#FAF6F0] pb-2">WhatsApp Orders & Admin Alerts</h3>
              
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Client / Business WhatsApp Number (For 1-Click Orders & Direct Buy) *</label>
                <input
                  type="tel"
                  placeholder="e.g. 919876543210 (with 91 country code)"
                  value={settings.whatsappNumber || ''}
                  onChange={(e) => {
                    handleFieldChange('whatsappNumber', e.target.value);
                    if (!settings.adminAlertPhone) {
                      handleFieldChange('adminAlertPhone', e.target.value);
                    }
                  }}
                  className="w-full border-2 border-emerald-600/60 px-3 py-2.5 text-[12px] font-semibold text-emerald-900 focus:outline-none focus:border-emerald-700 rounded-sm bg-emerald-50/20"
                />
                <p className="text-[11px] text-emerald-700 mt-1 leading-normal font-medium">
                  Website ke sabhi product pages par "ORDER ON WHATSAPP" aur Checkout page ke direct WhatsApp order isi number par aayenge.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Admin Notification WhatsApp / Mobile No. *</label>
                <input
                  type="tel"
                  placeholder="e.g. 919876543210 (with country code)"
                  value={settings.adminAlertPhone || ''}
                  onChange={(e) => handleFieldChange('adminAlertPhone', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
                <p className="text-[11px] text-gray-500 mt-1 leading-normal">
                  Jab bhi koi nayi inquiry, customer signup ya naya order aayega, is primary number par direct alert / WhatsApp notification send hogi.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Admin Alert Email</label>
                <input
                  type="email"
                  placeholder="e.g. sales@prabhukul.com"
                  value={settings.adminAlertEmail || ''}
                  onChange={(e) => handleFieldChange('adminAlertEmail', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>

              {/* Free Instant WhatsApp Alerts (CallMeBot) */}
              <div className="pt-2 border-t border-[#FAF6F0] space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">WhatsApp Direct API Key (CallMeBot - Optional Free)</label>
                  <a
                    href="https://www.callmebot.com/blog/free-api-whatsapp-messages/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-emerald-700 underline font-semibold"
                  >
                    Get Free WhatsApp Key
                  </a>
                </div>
                <input
                  type="text"
                  placeholder="e.g. 1234567 (Send 'I allow callmebot to send me messages' to +34 941 01 99 63)"
                  value={settings.whatsappApiKey || ''}
                  onChange={(e) => handleFieldChange('whatsappApiKey', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
                <p className="text-[10px] text-gray-500">
                  Yeh key enter karte hi website se koi bhi order ya inquiry aate hi CallMeBot automated WhatsApp message aapke number par seedha bhej dega.
                </p>
              </div>

              {/* Custom Webhook (Zapier/Make/Wati/Interakt) */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">WhatsApp Webhook URL (WATI / Interakt / Zapier)</label>
                <input
                  type="url"
                  placeholder="https://hooks.zapier.com/hooks/catch/..."
                  value={settings.whatsappWebhookUrl || ''}
                  onChange={(e) => handleFieldChange('whatsappWebhookUrl', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>
            </div>

            {/* Shiprocket Logistics Integration */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[#FAF6F0] pb-2">
                <Truck className="w-4 h-4 text-[#8D1B1C]" />
                <h3 className="font-serif text-md font-bold text-[#2D0B0C]">Shiprocket Logistics Setup</h3>
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Shiprocket Email (API User / Account) *</label>
                <input
                  type="email"
                  placeholder="e.g. prabhukulhathras@gmail.com"
                  value={settings.shiprocketEmail || ''}
                  onChange={(e) => handleFieldChange('shiprocketEmail', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Shiprocket Password *</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={settings.shiprocketPassword || ''}
                  onChange={(e) => handleFieldChange('shiprocketPassword', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Agar login par 403 Forbidden aaye, to Shiprocket Dashboard me jakar <span className="font-semibold text-gray-700">Settings &gt; API &gt; Add New API User</span> banayein aur uska email/password yaha dalein.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Pickup Location Name</label>
                <input
                  type="text"
                  placeholder="Primary"
                  value={settings.shiprocketPickupLocation || ''}
                  onChange={(e) => handleFieldChange('shiprocketPickupLocation', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Shiprocket dashboard me configured warehouse pickup address ka title (default: <span className="font-mono">Primary</span>).
                </p>
              </div>
            </div>

            {/* Global Meta Info */}
            <div className="space-y-4">
              <h3 className="font-serif text-md font-bold text-[#2D0B0C] border-b border-[#FAF6F0] pb-2">Site Configuration</h3>
              
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Global Site Title Prefix</label>
                <input
                  type="text"
                  value={settings.siteTitle || ''}
                  onChange={(e) => handleFieldChange('siteTitle', e.target.value)}
                  className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
                />
              </div>

              <div className="space-y-1 pt-1">
                <span className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold block mb-1">Sandbox Database Action</span>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('This will wipe all localstorage updates and restore site content to original defaults. Proceed?')) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                  className="px-4 py-2 border border-red-200 bg-red-50 text-red-700 text-[10px] font-bold tracking-widest uppercase hover:bg-red-100 transition-colors rounded-sm"
                >
                  Reset Default Site Data
                </button>
              </div>
            </div>

          </div>

          <div className="pt-4 border-t border-[#FAF6F0] flex items-center justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 bg-[#3E0F12] text-white text-[11px] font-bold tracking-widest uppercase px-8 py-3.5 hover:bg-[#2D0B0C] transition-colors rounded-sm"
            >
              <Save className="w-4 h-4" />
              Save Configurations
            </button>
          </div>
        </form>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* MOBILE APP AUTO-UPDATE BROADCAST CONTROL */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#E8DDD0] shadow-sm rounded-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#FAF6F0] gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#8D1B1C]/10 text-[#8D1B1C] flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-bold text-[#2D0B0C]">Mobile App Auto-Update Broadcast</h3>
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <Radio className="w-3 h-3 animate-pulse text-emerald-600" /> Live Push
                </span>
              </div>
              <p className="font-sans text-[12px] text-[#5C534E] mt-0.5">
                Yahan se aap jab bhi naya version release karenge, sabhi users aur admin ke phone mein instant **"Update Available"** popup show hoga. Baar-baar manually APK bhejni nahi padegi!
              </p>
            </div>
          </div>
        </div>

        {updateSuccess && (
          <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 text-[12px] flex items-center gap-2.5 rounded-sm">
            <Check className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
            <span>{updateSuccess}</span>
          </div>
        )}

        <form onSubmit={handleBroadcastUpdate} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Latest App Version</label>
              <input
                type="text"
                placeholder="e.g. 1.0.2"
                value={appRelease.latestVersion}
                onChange={(e) => setAppRelease({ ...appRelease, latestVersion: e.target.value })}
                required
                className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
              />
              <p className="text-[10px] text-gray-400">Current App Base Version: v{CURRENT_APP_VERSION} (Build {CURRENT_APP_BUILD})</p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Build Number (Integer)</label>
              <input
                type="number"
                placeholder="e.g. 102"
                value={appRelease.latestBuildNumber}
                onChange={(e) => setAppRelease({ ...appRelease, latestBuildNumber: e.target.value })}
                required
                className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
              />
              <p className="text-[10px] text-gray-400">Higher build number triggers automatic update detection on client apps.</p>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Direct APK Download / Install Link</label>
            <input
              type="url"
              placeholder="https://prabhukul.com/app-latest.apk ya Google Drive / Cloud Link"
              value={appRelease.apkDownloadUrl}
              onChange={(e) => setAppRelease({ ...appRelease, apkDownloadUrl: e.target.value })}
              required
              className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
            />
            <p className="text-[10px] text-gray-500">Jab user 'Install Update Now' dabayega, yeh link direct open ho kar APK download & install kar degi.</p>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Release Notes (Users ko kya naya dikhana hai)</label>
            <textarea
              rows={3}
              placeholder="Naye offers, performance upgrades, naye masale add huye hain..."
              value={appRelease.releaseNotes}
              onChange={(e) => setAppRelease({ ...appRelease, releaseNotes: e.target.value })}
              required
              className="w-full border border-[#D4A64A]/30 px-3 py-2.5 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm bg-white"
            />
          </div>

          <div className="flex items-center gap-3 p-3 bg-[#FAF6F0] rounded-xl border border-[#E8DDD0]">
            <input
              type="checkbox"
              id="forceUpdateToggle"
              checked={appRelease.forceUpdate}
              onChange={(e) => setAppRelease({ ...appRelease, forceUpdate: e.target.checked })}
              className="w-4 h-4 text-[#8D1B1C] rounded focus:ring-0 cursor-pointer"
            />
            <label htmlFor="forceUpdateToggle" className="text-xs font-semibold text-[#2D0B0C] cursor-pointer">
              Force Update (User tab tak app use nahi kar payega jab tak update na kare)
            </label>
          </div>

          <div className="pt-3 flex items-center justify-end">
            <button
              type="submit"
              disabled={publishingUpdate}
              className="flex items-center gap-2 bg-[#8D1B1C] text-white text-[11px] font-bold tracking-widest uppercase px-8 py-3.5 hover:bg-[#701516] transition-colors rounded-sm shadow-md disabled:opacity-50"
            >
              <UploadCloud className="w-4 h-4 text-[#E6B747]" />
              {publishingUpdate ? 'Broadcasting...' : 'Broadcast Update to All Apps'}
            </button>
          </div>
        </form>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. Complete Website Backup & Disaster Recovery                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#E8DDD0] shadow-sm rounded-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#FAF6F0]">
          <div>
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-[#8D1B1C]" />
              <h3 className="font-serif text-lg font-bold text-[#2D0B0C] uppercase tracking-wider">
                Website Full Backup & Disaster Recovery
              </h3>
            </div>
            <p className="font-sans text-[12px] text-[#5C534E] mt-1">
              Save your entire store catalog, prices, images, homepage content, categories and settings. Restore anytime with 1 click if anything goes wrong.
            </p>
          </div>
          <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 text-xs font-semibold self-start sm:self-auto">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Zero Data Loss Protection</span>
          </div>
        </div>

        {backupSuccess && (
          <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-3 text-[12px] rounded-sm">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{backupSuccess}</span>
          </div>
        )}

        {/* Action Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Export / Download Snapshot */}
          <div className="p-5 border border-[#D4A64A]/30 rounded-lg bg-[#FAF6F0]/40 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-[#3E0F12] font-serif font-bold text-sm uppercase">
                <Download className="w-4 h-4 text-[#8D1B1C]" />
                <span>Create & Download New Backup</span>
              </div>
              <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">
                Generates a complete timestamped JSON snapshot of your current products, images, categories, and settings, and immediately saves a copy to your PC and the Cloud.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateAndDownloadBackup}
              disabled={backupLoading}
              className="w-full flex items-center justify-center gap-2 bg-[#3E0F12] text-[#E6B747] text-[11px] font-bold tracking-widest uppercase px-5 py-3 hover:bg-[#2D0B0C] transition-all rounded-sm shadow-sm disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {backupLoading ? 'Creating Backup...' : 'Download Full Backup (.json)'}
            </button>
          </div>

          {/* Import / Restore from File */}
          <div className="p-5 border border-[#E8DDD0] rounded-lg bg-white flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-[#2D0B0C] font-serif font-bold text-sm uppercase">
                <RotateCcw className="w-4 h-4 text-amber-600" />
                <span>Restore From Backup File (.json)</span>
              </div>
              <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">
                Select any previously downloaded <code className="bg-gray-100 px-1 py-0.5 rounded text-[10px]">prabhukul_backup_*.json</code> file to restore your entire website state immediately.
              </p>
            </div>
            <div>
              <input
                ref={restoreFileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileRestore}
                disabled={backupLoading}
                className="hidden"
                id="restore-file-input"
              />
              <label
                htmlFor="restore-file-input"
                className={`w-full flex items-center justify-center gap-2 border-2 border-dashed border-[#8D1B1C]/40 bg-[#FAF6F0] text-[#8D1B1C] text-[11px] font-bold tracking-widest uppercase px-5 py-3 rounded-sm cursor-pointer hover:bg-[#8D1B1C]/5 transition-all ${
                  backupLoading ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Upload & Apply Backup File</span>
              </label>
            </div>
          </div>
        </div>

        {/* Cloud Snapshots List */}
        <div className="pt-4 border-t border-[#FAF6F0] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider text-[#5C534E] font-bold flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Recent Cloud Snapshots (1-Click Restore)</span>
            </span>
            <button
              type="button"
              onClick={loadCloudBackupsList}
              className="text-[10px] text-[#8D1B1C] hover:underline font-semibold"
            >
              Refresh Snapshots
            </button>
          </div>

          {loadingBackups ? (
            <p className="text-xs text-gray-400 py-2">Loading cloud snapshots...</p>
          ) : cloudBackups.length === 0 ? (
            <p className="text-xs text-gray-400 py-3 bg-[#FAF6F0] rounded p-3 text-center">
              No cloud snapshots created yet. Click "Download Full Backup" above to create your first cloud recovery point.
            </p>
          ) : (
            <div className="divide-y divide-gray-100 border border-[#E8DDD0] rounded-sm overflow-hidden bg-white">
              {cloudBackups.map((snap) => (
                <div key={snap.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF6F0]/50 transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-[#2D0B0C]">{snap.label || 'Website Snapshot'}</span>
                      <span className="text-[10px] bg-[#E8DDD0]/50 text-gray-600 px-2 py-0.5 rounded-full">
                        {snap.products?.length || snap.itemCounts?.products || 0} products
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {new Date(snap.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCloudRestore(snap)}
                    disabled={backupLoading}
                    className="self-start sm:self-auto flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider px-3.5 py-1.5 bg-amber-500/10 text-amber-900 border border-amber-300 rounded hover:bg-amber-500 hover:text-white transition-all disabled:opacity-50"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Apply This Backup</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
