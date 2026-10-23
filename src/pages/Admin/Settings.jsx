import React, { useState, useEffect } from 'react';
import { Save, Check, AlertCircle, Eye, EyeOff, Truck, Smartphone, UploadCloud, Radio } from 'lucide-react';
import { getAdminSettings, saveAdminSettings } from '../../services/db';
import { fetchCurrentCloudRelease, publishAppUpdate, CURRENT_APP_VERSION, CURRENT_APP_BUILD } from '../../services/appUpdateService';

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
  }, []);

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
              <h3 className="font-serif text-md font-bold text-[#2D0B0C] border-b border-[#FAF6F0] pb-2">Admin Alerts & Notifications</h3>
              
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

    </div>
  );
}
