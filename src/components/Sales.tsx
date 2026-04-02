import { useState } from "react";
import { ShoppingCart, Plus, Minus, Trash2, Banknote, CreditCard } from "lucide-react";
import Invoice from "./Invoice";
import type { Product, CartItem, ShopInfo, Credit } from "../types";

interface SalesProps {
  products: Product[];
  shopInfo: ShopInfo;
  onDecrementStock: (id: string, quantity: number) => void;
  onAddCredit: (credit: Credit) => void;
}

export default function Sales({ products, shopInfo, onDecrementStock, onAddCredit }: SalesProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMode, setPaymentMode] = useState<"cash" | "credit">("cash");
  const [amountReceived, setAmountReceived] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const addToCart = (product: Product) => {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        showToast(`Stock insuffisant: il ne reste que ${product.stock} unités`);
        return;
      }
      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      if (product.stock <= 0) {
        showToast("Ce produit est en rupture de stock");
        return;
      }
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (id: string, newQty: number) => {
    if (newQty === 0) {
      setCart(cart.filter((item) => item.id !== id));
      return;
    }
    const product = products.find((p) => p.id === id);
    if (product && newQty > product.stock) {
      showToast(`Stock insuffisant: il ne reste que ${product.stock} unités`);
      return;
    }
    setCart(cart.map((item) => (item.id === id ? { ...item, quantity: newQty } : item)));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const getTotal = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const getChange = () => {
    const received = parseInt(amountReceived) || 0;
    return received - getTotal();
  };

  const finalizeSale = () => {
    if (cart.length === 0) {
      showToast("Ajoutez des produits au panier avant de finaliser la vente");
      return;
    }

    if (paymentMode === "cash") {
      const received = parseInt(amountReceived) || 0;
      if (received < getTotal()) {
        showToast("Le montant reçu est inférieur au total de la vente");
        return;
      }
    }

    if (paymentMode === "credit" && !customerName.trim()) {
      showToast("Veuillez saisir le nom du client pour une vente à crédit");
      return;
    }

    // BUG FIX: Actually decrement stock when a sale is finalized
    cart.forEach((item) => {
      onDecrementStock(item.id, item.quantity);
    });

    // BUG FIX: If credit sale, add to credits list
    if (paymentMode === "credit") {
      onAddCredit({
        id: Date.now().toString(),
        customerName: customerName.trim(),
        amount: getTotal(),
        date: new Date().toISOString().split("T")[0],
      });
    }

    const mode = paymentMode === "cash" ? "comptant" : "crédit";
    const total = getTotal();
    showToast(
      `Vente ${mode} de ${total.toLocaleString()} FCFA enregistrée${
        paymentMode === "credit" ? ` pour ${customerName}` : ""
      }`
    );

    setCart([]);
    setAmountReceived("");
    setCustomerName("");
    setPaymentMode("cash");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-lg max-w-sm">
          {toastMessage}
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-gray-900">Nouvelle Vente</h2>
        <p className="text-gray-600">Sélectionnez les produits à vendre</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Products list */}
        <div className="bg-white rounded-lg shadow p-5">
          <h3 className="text-lg font-semibold mb-4">Produits disponibles</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => addToCart(product)}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-sm">{product.name}</h3>
                  {product.stock <= 10 && (
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full">
                      Stock bas
                    </span>
                  )}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-orange-600">
                    {product.price.toLocaleString()} FCFA
                  </span>
                  <span className="text-xs text-gray-500">{product.stock} en stock</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cart */}
        <div className="bg-white rounded-lg shadow p-5">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ShoppingCart size={20} />
            Panier ({cart.length})
          </h3>

          {cart.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">Votre panier est vide</p>
              <p className="text-sm text-gray-500">Cliquez sur un produit pour l&apos;ajouter</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{item.name}</h4>
                      <p className="text-xs text-gray-600">
                        {item.price.toLocaleString()} FCFA / unité
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className="border rounded p-1 hover:bg-gray-200 transition-colors"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        className="border rounded p-1 hover:bg-gray-200 transition-colors"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus size={16} />
                      </button>
                      <button
                        className="p-1 text-red-600 hover:text-red-700 ml-2"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Total:</span>
                  <span className="text-orange-600">
                    {getTotal().toLocaleString()} FCFA
                  </span>
                </div>
              </div>

              {/* Invoice buttons */}
              <Invoice
                items={cart}
                total={getTotal()}
                customerName={customerName}
                paymentMode={paymentMode}
                shopInfo={shopInfo}
                onGenerateInvoice={() => showToast("Facture générée avec succès")}
              />

              {/* Payment mode */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Mode de paiement</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPaymentMode("cash")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-colors ${
                      paymentMode === "cash"
                        ? "bg-orange-600 text-white"
                        : "border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <Banknote size={16} />
                    Comptant
                  </button>
                  <button
                    onClick={() => setPaymentMode("credit")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-colors ${
                      paymentMode === "credit"
                        ? "bg-orange-600 text-white"
                        : "border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <CreditCard size={16} />
                    Crédit
                  </button>
                </div>
              </div>

              {/* Cash: amount received */}
              {paymentMode === "cash" && (
                <div className="space-y-2">
                  <label htmlFor="amount" className="text-sm font-medium">
                    Montant reçu (FCFA)
                  </label>
                  <input
                    id="amount"
                    type="number"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    placeholder="Montant reçu du client"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {amountReceived && (
                    <div className="text-sm">
                      <span className="text-gray-600">Monnaie à rendre: </span>
                      <span
                        className={`font-bold ${
                          getChange() >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {getChange().toLocaleString()} FCFA
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Credit: customer name */}
              {paymentMode === "credit" && (
                <div className="space-y-2">
                  <label htmlFor="customer" className="text-sm font-medium">
                    Nom du client
                  </label>
                  <input
                    id="customer"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nom du client à crédit"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              )}

              <button
                onClick={finalizeSale}
                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-3 rounded-lg font-semibold text-lg transition-colors"
              >
                Finaliser la vente
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
