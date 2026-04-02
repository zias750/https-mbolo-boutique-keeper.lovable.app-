import { useState } from "react";
import { Users, Calendar, Trash2, AlertTriangle, CreditCard } from "lucide-react";
import type { Credit } from "../types";

interface CreditsProps {
  credits: Credit[];
  onUpdateAmount: (id: string, newAmount: number) => void;
  onDeleteCredit: (id: string) => void;
}

function getDebtAge(dateStr: string): "recent" | "medium" | "old" {
  const date = new Date(dateStr);
  const diffMs = Math.abs(new Date().getTime() - date.getTime());
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 7) return "recent";
  if (diffDays <= 30) return "medium";
  return "old";
}

function getAgeBadgeColor(age: "recent" | "medium" | "old"): string {
  switch (age) {
    case "recent":
      return "bg-green-100 text-green-800";
    case "medium":
      return "bg-orange-100 text-orange-800";
    case "old":
      return "bg-red-100 text-red-800";
  }
}

function getAgeLabel(age: "recent" | "medium" | "old"): string {
  switch (age) {
    case "recent":
      return "Récent";
    case "medium":
      return "< 1 mois";
    case "old":
      return "> 1 mois";
  }
}

export default function Credits({ credits, onUpdateAmount, onDeleteCredit }: CreditsProps) {
  const [repayments, setRepayments] = useState<Record<string, string>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const totalDebt = credits.reduce((sum, c) => sum + c.amount, 0);

  const handleRepay = (id: string) => {
    const amount = parseInt(repayments[id] || "0");
    const credit = credits.find((c) => c.id === id);
    if (!credit || amount <= 0) {
      showToast("Veuillez saisir un montant valide");
      return;
    }
    if (amount > credit.amount) {
      showToast("Le montant ne peut pas être supérieur à la dette");
      return;
    }

    const remaining = credit.amount - amount;
    if (remaining === 0) {
      onDeleteCredit(id);
      showToast(`${credit.customerName} a soldé sa dette`);
    } else {
      onUpdateAmount(id, remaining);
      showToast(`${amount.toLocaleString()} FCFA remboursés par ${credit.customerName}`);
    }
    setRepayments({ ...repayments, [id]: "" });
  };

  const handleDelete = (id: string) => {
    const credit = credits.find((c) => c.id === id);
    if (credit) {
      onDeleteCredit(id);
      showToast(`${credit.customerName} a été retiré de la liste des crédits`);
    }
    setDeleteConfirm(null);
  };

  const sorted = [...credits].sort((a, b) => b.amount - a.amount);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white px-4 py-3 rounded-lg shadow-lg max-w-sm">
          {toastMessage}
        </div>
      )}

      {/* Delete confirmation dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
            {(() => {
              const credit = credits.find((c) => c.id === deleteConfirm);
              if (!credit) return null;
              return (
                <>
                  <h3 className="font-bold text-lg flex items-center gap-2 mb-3">
                    <AlertTriangle className="text-red-500" size={20} />
                    Supprimer le client
                  </h3>
                  <p className="text-gray-600 mb-2">
                    Êtes-vous sûr de vouloir supprimer{" "}
                    <strong>{credit.customerName}</strong> de la liste des crédits ?
                  </p>
                  <p className="text-red-600 font-medium text-sm mb-4">
                    Cette action supprimera définitivement la dette de{" "}
                    {credit.amount.toLocaleString()} FCFA.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="flex-1 border border-gray-300 rounded-lg py-2 hover:bg-gray-50 transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => handleDelete(deleteConfirm)}
                      className="flex-1 bg-red-600 text-white rounded-lg py-2 hover:bg-red-700 transition-colors"
                    >
                      Supprimer
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-gray-900">Gestion des Crédits</h2>
        <p className="text-gray-600">Suivez les dettes de vos clients</p>
      </div>

      {/* Total Debt Summary */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">Total des dettes</h3>
            <p className="text-3xl font-bold">{totalDebt.toLocaleString()} FCFA</p>
            <p className="text-orange-100 mt-1">{credits.length} clients à crédit</p>
          </div>
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <CreditCard size={32} />
          </div>
        </div>
      </div>

      {/* Credit List */}
      <div className="space-y-4">
        {credits.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun crédit en cours
            </h3>
            <p className="text-gray-600">Toutes les dettes ont été remboursées !</p>
          </div>
        ) : (
          sorted.map((credit) => {
            const age = getDebtAge(credit.date);
            return (
              <div
                key={credit.id}
                className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full flex items-center justify-center">
                      <Users size={20} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900">
                        {credit.customerName}
                      </h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-2xl font-bold text-red-600">
                          {credit.amount.toLocaleString()} FCFA
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${getAgeBadgeColor(age)}`}
                        >
                          {getAgeLabel(age)}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar size={16} />
                          {new Date(credit.date).toLocaleDateString("fr-FR")}
                        </div>
                        {credit.phone && <span>📱 {credit.phone}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 min-w-0 sm:min-w-64">
                    <input
                      type="number"
                      placeholder="Montant"
                      value={repayments[credit.id] || ""}
                      onChange={(e) =>
                        setRepayments({ ...repayments, [credit.id]: e.target.value })
                      }
                      className="w-24 sm:w-28 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <button
                      onClick={() => handleRepay(credit.id)}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors"
                    >
                      Rembourser
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(credit.id)}
                      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
