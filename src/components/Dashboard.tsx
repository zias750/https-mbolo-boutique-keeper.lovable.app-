import {
  ShoppingCart,
  Users,
  AlertTriangle,
  TrendingUp,
  Package,
  ExternalLink,
} from "lucide-react";
import type { Product, Credit, TabName } from "../types";

interface DashboardProps {
  products: Product[];
  credits: Credit[];
  onTabChange: (tab: TabName) => void;
}

export default function Dashboard({ products, credits, onTabChange }: DashboardProps) {
  const totalProducts = products.length;
  const totalStockValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const lowStockItems = products.filter((p) => p.stock <= p.lowStockThreshold).length;
  const totalDebt = credits.reduce((sum, c) => sum + c.amount, 0);
  const totalCustomers = credits.length;

  // BUG FIX: Guard against division by zero when totalProducts is 0
  const avgProductValue = totalProducts > 0 ? Math.round(totalStockValue / totalProducts) : 0;

  // Simulated revenue (in real app, would come from sales history)
  const dailyRevenue = 45750;
  const weeklyRevenue = 320000;
  const monthlyRevenue = 1250000;

  const partners = [
    {
      id: 1,
      title: "Banque Atlantique",
      description: "Crédit professionnel à taux préférentiel pour commerçants",
      image: "https://via.placeholder.com/80x80/2563eb/white?text=BA",
      ctaText: "En savoir plus",
      bgColor: "from-blue-500 to-blue-600",
    },
    {
      id: 2,
      title: "Orange Money Pro",
      description: "Solution de paiement mobile pour votre boutique",
      image: "https://via.placeholder.com/80x80/ea580c/white?text=OM",
      ctaText: "S'inscrire",
      bgColor: "from-orange-500 to-orange-600",
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Bienvenue sur Mbolo Épicerie
        </h2>
        <p className="text-gray-600">
          Gérez votre boutique simplement et efficacement
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg shadow p-4">
          <div className="flex items-center gap-2 text-lg font-semibold mb-2">
            <ShoppingCart size={20} /> Ventes du jour
          </div>
          <div className="text-3xl font-bold">{dailyRevenue.toLocaleString()} FCFA</div>
          <p className="text-green-100 text-sm">+12% par rapport à hier</p>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg shadow p-4">
          <div className="flex items-center gap-2 text-lg font-semibold mb-2">
            <Users size={20} /> Dettes clients
          </div>
          <div className="text-3xl font-bold">{totalDebt.toLocaleString()} FCFA</div>
          <p className="text-orange-100 text-sm">{totalCustomers} clients à crédit</p>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg shadow p-4">
          <div className="flex items-center gap-2 text-lg font-semibold mb-2">
            <AlertTriangle size={20} /> Alertes stock
          </div>
          <div className="text-3xl font-bold">{lowStockItems}</div>
          <p className="text-red-100 text-sm">produits en rupture</p>
        </div>
      </div>

      {/* Revenue & Stock Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-5">
          <h3 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <TrendingUp className="text-blue-600" size={24} />
            Résumé Chiffre d&apos;Affaires
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Aujourd&apos;hui</span>
              <span className="font-bold text-green-600">
                {dailyRevenue.toLocaleString()} FCFA
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Cette semaine</span>
              <span className="font-bold text-blue-600">
                {weeklyRevenue.toLocaleString()} FCFA
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Ce mois</span>
              <span className="font-bold text-purple-600">
                {monthlyRevenue.toLocaleString()} FCFA
              </span>
            </div>
            <div className="bg-gradient-to-r from-green-50 to-blue-50 p-3 rounded-lg">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Moyenne journalière:</span>{" "}
                {Math.round(weeklyRevenue / 7).toLocaleString()} FCFA
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-5">
          <h3 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Package className="text-orange-600" size={24} />
            Résumé Stock
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Nombre de produits</span>
              <span className="font-bold text-blue-600">{totalProducts} articles</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Valeur totale du stock</span>
              <span className="font-bold text-green-600">
                {totalStockValue.toLocaleString()} FCFA
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Produits en stock bas</span>
              <span className="font-bold text-red-600">{lowStockItems} produits</span>
            </div>
            <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-3 rounded-lg">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Valeur moyenne par produit:</span>{" "}
                {avgProductValue.toLocaleString()} FCFA
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Partners */}
      <div className="bg-white rounded-lg shadow border-2 border-dashed border-yellow-300 bg-gradient-to-r from-yellow-50 to-orange-50 p-5">
        <h3 className="text-lg text-center text-gray-800 font-semibold mb-4">
          📢 Nos partenaires recommandés
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {partners.map((p) => (
            <div
              key={p.id}
              className={`bg-gradient-to-r ${p.bgColor} text-white rounded-lg p-4 flex items-center gap-4 hover:shadow-lg transition-shadow cursor-pointer`}
            >
              <div className="flex-shrink-0">
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-16 h-16 rounded-lg object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg mb-1">{p.title}</h3>
                <p className="text-sm opacity-90 mb-2 line-clamp-2">{p.description}</p>
                <div className="flex items-center gap-1 text-xs font-medium">
                  <span>{p.ctaText}</span>
                  <ExternalLink size={12} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-3">
          <p className="text-xs text-gray-600">
            💡 Ces services peuvent vous aider à développer votre activité
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-5">
        <h3 className="text-xl font-semibold mb-4">Actions rapides</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => onTabChange("sales")}
            className="h-20 flex flex-col items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg transition-colors"
          >
            <ShoppingCart size={24} />
            <span className="text-sm font-medium">Nouvelle Vente</span>
          </button>
          <button
            onClick={() => onTabChange("products")}
            className="h-20 flex flex-col items-center justify-center gap-2 border border-orange-300 hover:bg-orange-50 rounded-lg transition-colors"
          >
            <Package size={24} />
            <span className="text-sm font-medium">Nouveau Produit</span>
          </button>
          <button
            onClick={() => onTabChange("credits")}
            className="h-20 flex flex-col items-center justify-center gap-2 border border-blue-300 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Users size={24} />
            <span className="text-sm font-medium">Voir les Dettes</span>
          </button>
          <button
            onClick={() => onTabChange("products")}
            className="h-20 flex flex-col items-center justify-center gap-2 border border-red-300 hover:bg-red-50 rounded-lg transition-colors"
          >
            <AlertTriangle size={24} />
            <span className="text-sm font-medium">Stock Bas</span>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-5">
        <h3 className="text-xl font-semibold mb-4">Activité récente</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <ShoppingCart size={16} className="text-green-600" />
              </div>
              <div>
                <p className="font-medium">Vente - Mme Aminata</p>
                <p className="text-sm text-gray-600">Il y a 5 min</p>
              </div>
            </div>
            <span className="font-bold text-green-600">2,500 FCFA</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Users size={16} className="text-orange-600" />
              </div>
              <div>
                <p className="font-medium">Crédit - M. Ibrahim</p>
                <p className="text-sm text-gray-600">Il y a 15 min</p>
              </div>
            </div>
            <span className="font-bold text-orange-600">1,750 FCFA</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Package size={16} className="text-blue-600" />
              </div>
              <div>
                <p className="font-medium">Stock ajouté - Savon Azur</p>
                <p className="text-sm text-gray-600">Il y a 1 heure</p>
              </div>
            </div>
            <span className="font-bold text-blue-600">+50 unités</span>
          </div>
        </div>
      </div>
    </div>
  );
}
