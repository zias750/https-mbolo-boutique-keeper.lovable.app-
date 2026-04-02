import { Home, ShoppingCart, Package, Users, Settings } from "lucide-react";
import type { TabName } from "../types";

interface LayoutProps {
  activeTab: TabName;
  onTabChange: (tab: TabName) => void;
  children: React.ReactNode;
}

const tabs: { id: TabName; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Accueil", icon: Home },
  { id: "sales", label: "Ventes", icon: ShoppingCart },
  { id: "products", label: "Produits", icon: Package },
  { id: "credits", label: "Crédits", icon: Users },
  { id: "settings", label: "Paramètres", icon: Settings },
];

export default function Layout({ activeTab, onTabChange, children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
            M
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Mbolo Épicerie</h1>
            <p className="text-xs text-gray-500">Votre boutique, en plus simple.</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-20">
        <div className="max-w-5xl mx-auto flex justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center py-2 px-3 text-xs transition-colors ${
                  isActive
                    ? "text-orange-600 font-semibold"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon size={20} />
                <span className="mt-1">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
