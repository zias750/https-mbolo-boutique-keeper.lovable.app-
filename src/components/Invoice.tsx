import { FileText, Download } from "lucide-react";
import { escapeHtml } from "../utils/sanitize";
import type { CartItem, ShopInfo } from "../types";

interface InvoiceProps {
  items: CartItem[];
  total: number;
  customerName: string;
  paymentMode: "cash" | "credit";
  shopInfo: ShopInfo;
  onGenerateInvoice: () => void;
}

function generateInvoiceHtml(
  items: CartItem[],
  total: number,
  customerName: string,
  paymentMode: "cash" | "credit",
  shopInfo: ShopInfo
): string {
  const invoiceNumber = `FAC-${Date.now()}`;
  const date = new Date().toLocaleDateString("fr-FR");

  // BUG FIX: Sanitize all user-provided strings to prevent XSS injection
  const safeName = escapeHtml(shopInfo.name || "Mbolo Épicerie");
  const safeAddress = shopInfo.address ? escapeHtml(shopInfo.address) : "";
  const safePhone = shopInfo.phone ? escapeHtml(shopInfo.phone) : "";
  const safeEmail = shopInfo.email ? escapeHtml(shopInfo.email) : "";
  const safeCustomerName = customerName ? escapeHtml(customerName) : "";

  const itemsHtml = items
    .map((item) => {
      const safeProdName = escapeHtml(item.name);
      return `
        <tr>
          <td>${safeProdName}</td>
          <td>${item.quantity}</td>
          <td>${item.price.toLocaleString()} FCFA</td>
          <td>${(item.price * item.quantity).toLocaleString()} FCFA</td>
        </tr>`;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Facture ${escapeHtml(invoiceNumber)}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .logo { max-width: 80px; max-height: 80px; }
        .shop-info { text-align: right; }
        .shop-name { font-size: 24px; font-weight: bold; color: #f97316; }
        .invoice-title { text-align: center; font-size: 28px; font-weight: bold; margin: 30px 0; color: #1f2937; }
        .invoice-details { margin-bottom: 30px; }
        .customer-section { background: #f9fafb; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        th { background-color: #f97316; color: white; font-weight: bold; }
        .total-row { font-weight: bold; font-size: 18px; background-color: #fef3c7; }
        .payment-info { margin-top: 20px; padding: 15px; background: #ecfdf5; border-radius: 8px; }
        .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          ${shopInfo.logo ? `<img src="${escapeHtml(shopInfo.logo)}" alt="Logo" class="logo">` : ""}
        </div>
        <div class="shop-info">
          <div class="shop-name">${safeName}</div>
          ${safeAddress ? `<div>${safeAddress}</div>` : ""}
          ${safePhone ? `<div>Tél: ${safePhone}</div>` : ""}
          ${safeEmail ? `<div>${safeEmail}</div>` : ""}
        </div>
      </div>

      <div class="invoice-title">FACTURE</div>

      <div class="invoice-details">
        <div style="display: flex; justify-content: space-between;">
          <div>
            <strong>N° Facture:</strong> ${escapeHtml(invoiceNumber)}<br>
            <strong>Date:</strong> ${escapeHtml(date)}
          </div>
          ${
            safeCustomerName
              ? `<div class="customer-section">
                  <strong>Client:</strong><br>
                  ${safeCustomerName}
                </div>`
              : ""
          }
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Produit</th>
            <th>Quantité</th>
            <th>Prix unitaire</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
          <tr class="total-row">
            <td colspan="3"><strong>TOTAL À PAYER</strong></td>
            <td><strong>${total.toLocaleString()} FCFA</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="payment-info">
        <strong>Mode de paiement:</strong> ${paymentMode === "cash" ? "Comptant" : "Crédit"}
        ${paymentMode === "credit" ? "<br><em>Vente à crédit - Montant à recouvrer</em>" : ""}
      </div>

      <div class="footer">
        <p>Merci pour votre confiance !</p>
        <p>Facture générée par Mbolo Épicerie</p>
      </div>
    </body>
    </html>
  `;
}

export default function Invoice({
  items,
  total,
  customerName,
  paymentMode,
  shopInfo,
  onGenerateInvoice,
}: InvoiceProps) {
  if (items.length === 0) return null;

  const handleDownload = () => {
    const html = generateInvoiceHtml(items, total, customerName, paymentMode, shopInfo);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `facture-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onGenerateInvoice();
  };

  const handlePreview = () => {
    const html = generateInvoiceHtml(items, total, customerName, paymentMode, shopInfo);
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  };

  return (
    <div className="flex gap-2 mt-4">
      <button
        onClick={handlePreview}
        className="flex-1 flex items-center justify-center gap-2 border border-gray-300 rounded-lg px-3 py-2 text-sm hover:bg-gray-50 transition-colors"
      >
        <FileText size={16} />
        Aperçu facture
      </button>
      <button
        onClick={handleDownload}
        className="flex-1 flex items-center justify-center gap-2 border border-gray-300 rounded-lg px-3 py-2 text-sm hover:bg-gray-50 transition-colors"
      >
        <Download size={16} />
        Télécharger
      </button>
    </div>
  );
}
