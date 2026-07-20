import { LogOut, Pencil, ReceiptText, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function SummaryPanel({
  summary,
  onCheckout,
  checkingOut = false,
  onEdit,
  onDelete,
  onEditCharge,
  onDeleteCharge
}) {
  const [paymentMethod, setPaymentMethod] = useState("CARD");
  const [operatorNo, setOperatorNo] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    setOperatorNo("");
    setPassword("");
    setPaymentMethod("CARD");
  }, [summary?.stayId]);

  async function handleCheckout() {
    const payload = { paymentMethod, operatorNo, password };
    setOperatorNo("");
    setPassword("");
    await onCheckout(payload);
  }

  if (!summary) {
    return (
      <section className="panel summary-panel">
        <div className="empty-state">Checkout için aktif bir konaklama seç</div>
      </section>
    );
  }

  return (
    <section className="panel summary-panel">
      <div className="panel-header">
        <h2>Checkout Özeti</h2>
        <div className="row-actions">
          <button className="icon-button" type="button" onClick={() => onEdit(summary)} title="Düzenle">
            <Pencil size={16} />
          </button>
          <button className="icon-button danger-icon" type="button" onClick={() => onDelete(summary)} title="Sil">
            <Trash2 size={16} />
          </button>
          <ReceiptText size={20} />
        </div>
      </div>

      <div className="summary-grid">
        <div>
          <small>Müşteri</small>
          <strong>{summary.customerName}</strong>
        </div>
        <div>
          <small>Oda</small>
          <strong>{summary.roomNumber}</strong>
        </div>
        <div>
          <small>Kart</small>
          <strong>{summary.cardNumber}</strong>
        </div>
        <div>
          <small>Gece</small>
          <strong>{summary.nights}</strong>
        </div>
      </div>

      <div className="charge-table">
        <div className="charge-table-head">
          <span>Kalem</span>
          <span>Tutar</span>
          <span></span>
        </div>
        <div className="charge-row">
          <span>Oda ücreti</span>
          <b>{formatMoney(summary.roomAmount)} TL</b>
          <span></span>
        </div>
        {summary.charges.map((charge) => (
          <div className="charge-row" key={charge.id}>
            <span>
              {charge.serviceName}
              {charge.description ? <small>{charge.description}</small> : null}
            </span>
            <b>{formatMoney(charge.amount)} TL</b>
            <div className="row-actions">
              <button className="icon-button" type="button" onClick={() => onEditCharge(charge, summary.stayId)} title="Düzenle">
                <Pencil size={16} />
              </button>
              <button
                className="icon-button danger-icon"
                type="button"
                onClick={() => onDeleteCharge({ ...charge, stayId: summary.stayId })}
                title="Sil"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="total-box">
        <span>Hizmetler</span>
        <b>{formatMoney(summary.serviceAmount)} TL</b>
        <span>Vergi</span>
        <b>{formatMoney(summary.taxAmount)} TL</b>
        <span>Toplam</span>
        <strong>{formatMoney(summary.totalAmount)} TL</strong>
      </div>

      <div className="checkout-actions">
        <label>
          Ödeme tipi
          <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
            <option value="CARD">Kart</option>
            <option value="CASH">Nakit</option>
            <option value="BANK_TRANSFER">Havale</option>
          </select>
        </label>
        <label>
          Yetkili No
          <input
            value={operatorNo}
            onChange={(event) => setOperatorNo(event.target.value)}
            placeholder="Yetkili no: 0000"
            required
          />
        </label>
        <label>
          Şifre
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Şifre: 0000"
            required
          />
        </label>
        <button
          className="danger-button"
          type="button"
          onClick={handleCheckout}
          disabled={checkingOut || !operatorNo || !password}
        >
          <LogOut size={18} />
          {checkingOut ? "İşleniyor" : "Checkout"}
        </button>
      </div>
    </section>
  );
}

function formatMoney(value) {
  return Number(value ?? 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
