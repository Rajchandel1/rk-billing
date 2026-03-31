import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import ConfirmModal from '../components/ConfirmModal';
import {
  User,
  Phone,
  MapPin,
  CreditCard,
  Upload,
  Download,
  Trash2,
  Save,
  Image,
} from 'lucide-react';

export default function Settings() {
  const profile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);
  const exportData = useAppStore((s) => s.exportData);
  const importData = useAppStore((s) => s.importData);
  const clearAllData = useAppStore((s) => s.clearAllData);

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [upiId, setUpiId] = useState(profile.upiId);
  const [logo, setLogo] = useState<string | undefined>(profile.logo);

  const jsonInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Sync local state from profile on mount and when profile changes externally
  useEffect(() => {
    setName(profile.name);
    setPhone(profile.phone);
    setAddress(profile.address);
    setUpiId(profile.upiId);
    setLogo(profile.logo);
  }, [profile]);

  // Auto-hide success messages after 3 seconds
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  useEffect(() => {
    if (importSuccess) {
      const timer = setTimeout(() => setImportSuccess(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [importSuccess]);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await setProfile({ name, phone, address, upiId, logo });
      setShowSuccess('Profile saved successfully!');
    } catch {
      setShowSuccess('Failed to save profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setLogo(base64);
    };
    reader.readAsDataURL(file);

    // Reset input so the same file can be re-selected
    e.target.value = '';
  };

  const handleRemoveLogo = () => {
    setLogo(undefined);
  };

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `sparkbill-backup-${date}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const json = reader.result as string;
      const success = await importData(json);
      if (success) {
        setImportSuccess('Data imported successfully!');
      } else {
        setImportSuccess('Failed to import data. Invalid file format.');
      }
    };
    reader.readAsText(file);

    // Reset input
    e.target.value = '';
  };

  const handleClearAll = async () => {
    await clearAllData();
    setShowClearConfirm(false);
  };

  return (
    <div className="px-4 pt-6 pb-24 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your profile and app data
        </p>
      </div>

      {/* Electrician Profile Section */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 mb-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
            <User size={20} className="text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Electrician Profile
            </h2>
            <p className="text-xs text-slate-400">
              Shown on all bills and quotations
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Your Name (shown on all bills)
            </label>
            <div className="relative">
              <User
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="input-field w-full pl-10"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              WhatsApp Number
            </label>
            <div className="relative">
              <Phone
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter WhatsApp number"
                className="input-field w-full pl-10"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Your Address
            </label>
            <div className="relative">
              <MapPin
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your address"
                rows={3}
                className="input-field w-full pl-10 resize-none"
              />
            </div>
          </div>

          {/* UPI ID */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              UPI ID for QR Code Payment
            </label>
            <div className="relative">
              <CreditCard
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="e.g. yourname@upi"
                className="input-field w-full pl-10"
              />
            </div>
          </div>

          {/* Logo Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Business Logo
            </label>
            <div className="flex items-center gap-4">
              {logo ? (
                <img
                  src={logo}
                  alt="Business logo"
                  className="w-20 h-20 object-cover rounded-xl border border-stone-200"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl border-2 border-dashed border-stone-300 flex items-center justify-center bg-stone-50">
                  <Image size={28} className="text-stone-400" />
                </div>
              )}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="btn-secondary text-sm flex items-center gap-2"
                >
                  <Upload size={16} />
                  {logo ? 'Change Logo' : 'Upload Logo'}
                </button>
                {logo && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="text-sm text-rose-600 hover:text-rose-700 flex items-center gap-1.5 transition-colors"
                  >
                    <Trash2 size={14} />
                    Remove Logo
                  </button>
                )}
              </div>
            </div>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </div>

          {/* Save Profile Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => void handleSaveProfile()}
              className="btn-primary w-full flex items-center justify-center gap-2"
              disabled={isSaving}
            >
              <Save size={18} />
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
            {showSuccess && (
              <p className="text-sm text-emerald-600 mt-2 text-center font-medium">
                {showSuccess}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Data Management Section */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 mb-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
            <Download size={20} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Data Management
            </h2>
            <p className="text-xs text-slate-400">
              Backup, restore, or clear your data
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Export Data */}
          <button
            type="button"
            onClick={handleExport}
            className="btn-secondary w-full flex items-center justify-center gap-2"
          >
            <Download size={18} />
            Export Data (Backup)
          </button>

          {/* Import Data */}
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="btn-secondary w-full flex items-center justify-center gap-2"
          >
            <Upload size={18} />
            Import Data (Restore)
          </button>
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
          {importSuccess && (
            <p
              className={`text-sm mt-1 text-center font-medium ${
                importSuccess.startsWith('Failed') ||
                importSuccess.startsWith('Error')
                  ? 'text-rose-600'
                  : 'text-emerald-600'
              }`}
            >
              {importSuccess}
            </p>
          )}

          {/* Clear All Data */}
          <div className="pt-3 border-t border-stone-200">
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="btn-danger w-full flex items-center justify-center gap-2"
            >
              <Trash2 size={18} />
              Clear All Data
            </button>
          </div>
        </div>
      </div>

      {/* Clear All Data Confirm Modal */}
      <ConfirmModal
        isOpen={showClearConfirm}
        title="Clear All Data"
        message="This will permanently delete all your profile, bills, and quotations. This action cannot be undone. Are you sure?"
        confirmLabel="Clear Everything"
        cancelLabel="Cancel"
        onConfirm={handleClearAll}
        onCancel={() => setShowClearConfirm(false)}
        danger
      />
    </div>
  );
}
