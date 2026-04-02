import { useState } from "react";
import { Save, Shield, Globe, Key } from "lucide-react";

interface ProviderSettings {
  enabled: boolean;
  apiKey: string;
  apiSecret: string;
  merchantId: string;
  environment: "sandbox" | "production";
}

interface AppSettings {
  airtel: ProviderSettings;
  moov: ProviderSettings;
  callbackUrl: string;
  defaultCurrency: string;
}

const defaultSettings: AppSettings = {
  airtel: {
    enabled: true,
    apiKey: "",
    apiSecret: "",
    merchantId: "",
    environment: "sandbox",
  },
  moov: {
    enabled: true,
    apiKey: "",
    apiSecret: "",
    merchantId: "",
    environment: "sandbox",
  },
  callbackUrl: "",
  defaultCurrency: "XAF",
};

export function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [saved, setSaved] = useState(false);

  const updateAirtel = (field: keyof ProviderSettings, value: string | boolean) => {
    setSettings((prev) => ({
      ...prev,
      airtel: { ...prev.airtel, [field]: value },
    }));
    setSaved(false);
  };

  const updateMoov = (field: keyof ProviderSettings, value: string | boolean) => {
    setSettings((prev) => ({
      ...prev,
      moov: { ...prev.moov, [field]: value },
    }));
    setSaved(false);
  };

  const handleSave = () => {
    // In production, persist to backend/localStorage
    localStorage.setItem("mbolo_payment_settings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Parametres</h2>
          <p className="text-sm text-gray-500 mt-1">
            Configurez vos fournisseurs de paiement mobile money
          </p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <Save className="h-4 w-4" />
          {saved ? "Enregistre !" : "Enregistrer"}
        </button>
      </div>

      {/* General settings */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gray-100 rounded-lg">
            <Globe className="h-5 w-5 text-gray-600" />
          </div>
          <h3 className="text-base font-semibold text-gray-900">General</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              URL de callback
            </label>
            <input
              type="url"
              value={settings.callbackUrl}
              onChange={(e) => {
                setSettings((prev) => ({ ...prev, callbackUrl: e.target.value }));
                setSaved(false);
              }}
              placeholder="https://votre-domaine.com/api/payments/callback"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Devise par defaut
            </label>
            <select
              value={settings.defaultCurrency}
              onChange={(e) => {
                setSettings((prev) => ({
                  ...prev,
                  defaultCurrency: e.target.value,
                }));
                setSaved(false);
              }}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm bg-white transition-colors"
            >
              <option value="XAF">XAF (Franc CFA BEAC)</option>
              <option value="XOF">XOF (Franc CFA BCEAO)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Airtel Money Settings */}
      <ProviderSettingsCard
        title="Airtel Money"
        subtitle="Configuration de l'API Airtel Africa"
        color="red"
        icon="AM"
        settings={settings.airtel}
        onUpdate={updateAirtel}
      />

      {/* Moov Money Settings */}
      <ProviderSettingsCard
        title="Moov Money"
        subtitle="Configuration de l'API Moov Africa"
        color="blue"
        icon="MM"
        settings={settings.moov}
        onUpdate={updateMoov}
      />

      {/* Security note */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <Shield className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-900">
            Securite des cles API
          </p>
          <p className="text-sm text-amber-700 mt-1">
            En production, les cles API doivent etre stockees de maniere securisee
            cote serveur. Ne jamais exposer les cles secretes dans le code client.
            Utilisez des variables d'environnement et un backend securise.
          </p>
        </div>
      </div>
    </div>
  );
}

function ProviderSettingsCard({
  title,
  subtitle,
  color,
  icon,
  settings,
  onUpdate,
}: {
  title: string;
  subtitle: string;
  color: "red" | "blue";
  icon: string;
  settings: ProviderSettings;
  onUpdate: (field: keyof ProviderSettings, value: string | boolean) => void;
}) {
  const bgColor = color === "red" ? "bg-red-50" : "bg-blue-50";
  const textColor = color === "red" ? "text-red-600" : "text-blue-600";

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 ${bgColor} rounded-lg`}>
            <span className={`${textColor} font-bold text-sm`}>{icon}</span>
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">{title}</h3>
            <p className="text-xs text-gray-500">{subtitle}</p>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => onUpdate("enabled", e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
        </label>
      </div>

      {settings.enabled && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
              <Key className="h-3.5 w-3.5" /> Cle API
            </label>
            <input
              type="password"
              value={settings.apiKey}
              onChange={(e) => onUpdate("apiKey", e.target.value)}
              placeholder="Votre cle API"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm transition-colors"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
              <Key className="h-3.5 w-3.5" /> Secret API
            </label>
            <input
              type="password"
              value={settings.apiSecret}
              onChange={(e) => onUpdate("apiSecret", e.target.value)}
              placeholder="Votre secret API"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              ID Marchand
            </label>
            <input
              type="text"
              value={settings.merchantId}
              onChange={(e) => onUpdate("merchantId", e.target.value)}
              placeholder="Votre ID marchand"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Environnement
            </label>
            <select
              value={settings.environment}
              onChange={(e) => onUpdate("environment", e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm bg-white transition-colors"
            >
              <option value="sandbox">Sandbox (Test)</option>
              <option value="production">Production</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
