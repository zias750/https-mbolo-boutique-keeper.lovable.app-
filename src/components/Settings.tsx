import { useState } from "react";
import { Store, Save, ImagePlus } from "lucide-react";
import type { ShopInfo } from "../types";

interface SettingsProps {
  shopInfo: ShopInfo;
  onSave: (info: ShopInfo) => void;
}

export default function Settings({ shopInfo, onSave }: SettingsProps) {
  const [form, setForm] = useState<ShopInfo>(shopInfo);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleFieldChange = (field: keyof ShopInfo, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm((prev) => ({ ...prev, logo: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onSave(form);
    showToast("Les informations de votre commerce ont été enregistrées");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-lg max-w-sm">
          {toastMessage}
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-gray-900">Paramètres</h2>
        <p className="text-gray-600">Configurez les informations de votre commerce</p>
      </div>

      {/* Shop Info Form */}
      <div className="bg-white rounded-lg shadow p-5">
        <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <Store size={20} />
          Informations du commerce
        </h3>
        <div className="space-y-4">
          {/* Logo */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Logo du commerce</label>
            <div className="flex items-center gap-4">
              {form.logo ? (
                <img
                  src={form.logo}
                  alt="Logo"
                  className="w-20 h-20 object-cover rounded-lg border"
                />
              ) : (
                <div className="w-20 h-20 bg-gray-100 rounded-lg border flex items-center justify-center">
                  <ImagePlus size={24} className="text-gray-400" />
                </div>
              )}
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label
                  htmlFor="logo-upload"
                  className="cursor-pointer inline-block border border-gray-300 rounded-lg px-3 py-2 text-sm hover:bg-gray-50 transition-colors"
                >
                  Choisir un logo
                </label>
              </div>
            </div>
          </div>

          {/* Form fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="shopName" className="text-sm font-medium">
                Nom du commerce
              </label>
              <input
                id="shopName"
                value={form.name}
                onChange={(e) => handleFieldChange("name", e.target.value)}
                placeholder="Nom de votre boutique"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="shopPhone" className="text-sm font-medium">
                Téléphone
              </label>
              <input
                id="shopPhone"
                value={form.phone}
                onChange={(e) => handleFieldChange("phone", e.target.value)}
                placeholder="77 123 456"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="shopAddress" className="text-sm font-medium">
                Adresse
              </label>
              <input
                id="shopAddress"
                value={form.address}
                onChange={(e) => handleFieldChange("address", e.target.value)}
                placeholder="Adresse complète de votre boutique"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="shopEmail" className="text-sm font-medium">
                Email (optionnel)
              </label>
              <input
                id="shopEmail"
                type="email"
                value={form.email}
                onChange={(e) => handleFieldChange("email", e.target.value)}
                placeholder="email@exemple.com"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <button
            onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors"
          >
            <Save size={16} />
            Sauvegarder les paramètres
          </button>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-white rounded-lg shadow p-5">
        <h3 className="text-lg font-semibold mb-4">À propos de l&apos;application</h3>
        <div className="space-y-3">
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              <strong>Version :</strong> 1.0.0
            </p>
            <p>
              <strong>Développé pour :</strong> Les petits commerçants d&apos;Afrique
              francophone
            </p>
            <p>
              <strong>Slogan :</strong> Votre boutique, en plus simple !
            </p>
          </div>
          <div className="border-t pt-3">
            <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-4 rounded-lg border border-orange-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  JM
                </div>
                <div>
                  <p className="font-semibold text-gray-800">Créé par</p>
                  <p className="text-lg font-bold text-orange-600">
                    Josias MAGANGA NGUIMBI
                  </p>
                  <p className="text-sm text-gray-600">
                    Développeur d&apos;applications pour l&apos;Afrique
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
