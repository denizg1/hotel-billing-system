import { LogOut, Pencil, ReceiptText, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "../i18n.jsx";

export default function SummaryPanel({
  summary,
  onCheckout,
  checkingOut = false,
  onEdit,
  onDelete,
  onEditCharge,
  onDeleteCharge
}) {
  const { t, money } = useLanguage();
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
        <div className="empty-state">{t("Checkout için aktif bir konaklama seç")}</div>
      </section>
    );
  }

  return (
    <section className="panel summary-panel">
      <div className="panel-header">
        <h2>{t("Checkout Özeti")}</h2>
        <div className="row-actions">
          <button className="icon-button" type="button" onClick={() => onEdit(summary)} title={t("Düzenle")}>
            <Pencil size={16} />
          </button>
          <button className="icon-button danger-icon" type="button" onClick={() => onDelete(summary)} title={t("Sil")}>
            <Trash2 size={16} />
          </button>
          <ReceiptText size={20} />
        </div>
      </div>

      <div className="summary-grid">
        <div>
          <small>{t("Müşteri")}</small>
          <strong>{summary.customerName}</strong>
        </div>
        <div>
          <small>{t("Oda")}</small>
          <strong>{summary.roomNumber}</strong>
        </div>
        <div>
          <small>{t("Kart")}</small>
          <strong>{summary.cardNumber}</strong>
        </div>
        <div>
          <small>{t("Gece")}</small>
          <strong>{summary.nights}</strong>
        </div>
      </div>

      <div className="charge-table">
        <div className="charge-table-head">
          <span>{t("Kalem")}</span>
          <span>{t("Tutar")}</span>
          <span></span>
        </div>
        <div className="charge-row">
          <span>{t("Oda ücreti")}</span>
          <b>{money(summary.roomAmount, summary.currency)}</b>
          <span></span>
        </div>
        {summary.charges.map((charge) => (
          <div className="charge-row" key={charge.id}>
            <span>
              {t(charge.serviceName)}
              {charge.description ? <small>{charge.description}</small> : null}
            </span>
            <b>{money(charge.amount, summary.currency)}</b>
            <div className="row-actions">
              <button className="icon-button" type="button" onClick={() => onEditCharge(charge, summary.stayId)} title={t("Düzenle")}>
                <Pencil size={16} />
              </button>
              <button
                className="icon-button danger-icon"
                type="button"
                onClick={() => onDeleteCharge({ ...charge, stayId: summary.stayId })}
                title={t("Sil")}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="total-box">
        <span>{t("Hizmetler")}</span>
        <b>{money(summary.serviceAmount, summary.currency)}</b>
        <span>{t("Vergi")}</span>
        <b>{money(summary.taxAmount, summary.currency)}</b>
        <span>{t("Toplam")}</span>
        <strong>{money(summary.totalAmount, summary.currency)}</strong>
      </div>

      <div className="checkout-actions">
        <label>
          {t("Ödeme tipi")}
          <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
            <option value="CARD">{t("Kart")}</option>
            <option value="CASH">{t("Nakit")}</option>
            <option value="BANK_TRANSFER">{t("Havale")}</option>
          </select>
        </label>
        <label>
          {t("Yetkili No")}
          <input
            value={operatorNo}
            onChange={(event) => setOperatorNo(event.target.value)}
            placeholder={t("Yetkili no: 0000")}
            required
          />
        </label>
        <label>
          {t("Şifre")}
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={t("Şifre: 0000")}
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
          {checkingOut ? t("İşleniyor") : "Checkout"}
        </button>
      </div>
    </section>
  );
}
