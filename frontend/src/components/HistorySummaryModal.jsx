import { Pencil, ReceiptText, Trash2, X } from "lucide-react";
import { useLanguage } from "../i18n.jsx";

export default function HistorySummaryModal({
  summary,
  onClose,
  onEditStay,
  onDeleteStay,
  onEditCharge,
  onDeleteCharge
}) {
  const { t, money } = useLanguage();
  if (!summary) return null;

  return (
    <div className="modal-backdrop">
      <section className="modal modal-wide">
        <div className="panel-header">
          <div>
            <h2>{t("Geçmiş Detay")}</h2>
            <p>{t("Checkout edilmiş konaklama ve harcama kalemleri")}</p>
          </div>
          <div className="row-actions">
            <button className="icon-button" type="button" onClick={() => onEditStay(summary)} title={t("Konaklamayı düzenle")}>
              <Pencil size={16} />
            </button>
            <button className="icon-button danger-icon" type="button" onClick={() => onDeleteStay(summary)} title={t("Konaklamayı sil")}>
              <Trash2 size={16} />
            </button>
            <button className="icon-button" type="button" onClick={onClose} title={t("Kapat")}>
              <X size={18} />
            </button>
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
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => onEditCharge(charge, summary.stayId)}
                  title={t("Harcama düzenle")}
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="icon-button danger-icon"
                  type="button"
                  onClick={() => onDeleteCharge({ ...charge, stayId: summary.stayId })}
                  title={t("Harcama sil")}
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
          <span>{t("Ödenen")}</span>
          <b>{money(summary.paidAmount, summary.currency)}</b>
          <span>{t("Bakiye farkı")}</span>
          <b>{money(summary.balance, summary.currency)}</b>
        </div>
      </section>
    </div>
  );
}
