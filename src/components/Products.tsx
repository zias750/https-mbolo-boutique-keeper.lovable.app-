import { useState } from "react";
import { Plus, Search, Trash2, Edit, AlertTriangle } from "lucide-react";
import type { Product } from "../types";

interface ProductsProps {
  products: Product[];
  onAddProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export default function Products({ products, onAddProduct, onDeleteProduct }: ProductsProps) {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    lowStockThreshold: "",
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockProducts = products.filter((p) => p.stock <= p.lowStockThreshold);

  const handleAdd = () => {
    if (!form.name || !form.price || !form.stock) {
      showToast("Veuillez remplir tous les champs obligatoires");
      return;
    }
    const product: Product = {
      id: Date.now().toString(),
      name: form.name,
      price: parseInt(form.price),
      stock: parseInt(form.stock),
      lowStockThreshold: parseInt(form.lowStockThreshold) || 10,
    };
    onAddProduct(product);
    setForm({ name: "", price: "", stock: "", lowStockThreshold: "" });
    setDialogOpen(false);
    showToast(`${product.name} a été ajouté avec succès`);
  };

  const handleDelete = (id: string) => {
    onDeleteProduct(id);
    showToast("Le produit a été supprimé avec succès");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-lg max-w-sm">
          {toastMessage}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Produits</h2>
          <p className="text-gray-600">Gérez votre catalogue de produits</p>
        </div>
        <button
          onClick={() => setDialogOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={20} />
          Nouveau Produit
        </button>
      </div>

      {/* Add Product Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold mb-4">Ajouter un nouveau produit</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Nom du produit *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ex: Savon Azur"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Prix de vente (FCFA) *</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="Ex: 250"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Stock initial *</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  placeholder="Ex: 50"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Seuil d&apos;alerte stock bas</label>
                <input
                  type="number"
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                  placeholder="Ex: 10"
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setDialogOpen(false)}
                  className="flex-1 border border-gray-300 rounded-lg py-2 hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleAdd}
                  className="flex-1 bg-orange-600 text-white rounded-lg py-2 hover:bg-orange-700 transition-colors"
                >
                  Ajouter le produit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-5">
          <h3 className="text-red-700 font-semibold flex items-center gap-2 mb-3">
            <AlertTriangle size={20} />
            Alertes Stock Bas ({lowStockProducts.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-white p-3 rounded-lg"
              >
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-sm text-gray-600">Stock: {p.stock} unités</p>
                </div>
                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                  Stock bas
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          size={20}
        />
        <input
          placeholder="Rechercher un produit..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((product) => (
          <div key={product.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-lg flex items-center justify-center">
                  <Edit size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{product.name}</h3>
                  <p className="text-2xl font-bold text-orange-600">
                    {product.price.toLocaleString()} FCFA
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(product.id)}
                className="p-1 text-red-600 hover:text-red-700"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Stock:</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{product.stock} unités</span>
                  {product.stock <= product.lowStockThreshold && (
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                      Bas
                    </span>
                  )}
                </div>
              </div>
              <div className="flex justify-between items-center text-sm text-gray-600">
                <span>Seuil d&apos;alerte:</span>
                <span>{product.lowStockThreshold} unités</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8">
          <Edit size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">Aucun produit trouvé</p>
        </div>
      )}
    </div>
  );
}
