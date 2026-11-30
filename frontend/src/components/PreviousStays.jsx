import { History, Info, Pencil, ReceiptText, RefreshCw, Trash2 } from "lucide-react";
import { useLanguage } from "../i18n.jsx";

export default function PreviousStays({ stays, onRefresh, onOpen, onInfo, onEdit, onDelete }) {
  const { language, t, money, date } = useLanguage();
  return (
    <section className="panel previous-stays">
      <div className="panel-header">
        <h2>{t("Geçmiş Konaklamalar")}</h2>
        <button className="icon-button" type="button" onClick={onRefresh} title={t("Yenile")}>
          <RefreshCw size={18} />
        </button>
      </div>
      {stays.length === 0 ? (
        <div className="empty-state">{t("Checkout edilmiş konaklama yok")}</div>
      ) : (
        <div className="history-list">
          {stays.map((stay) => (
            <article className="history-row" key={stay.stayId}>
              <History size={18} />
              <span>
                <strong>{t("Oda")} {stay.roomNumber} · {stay.customerName}</strong>
                <small>{stay.cardNumber} · {date(stay.checkIn)} - {date(stay.checkOut)}</small>
              </span>
              <span>
                <small>{stay.nights} {language === "en" && stay.nights !== 1 ? "nights" : t("gece")}</small>
                <b>{money(stay.totalAmount, stay.currency)}</b>
              </span>
              <div className="row-actions">
                <button className="icon-button" type="button" onClick={() => onInfo(stay)} title={t("Bilgi")}>
                  <Info size={16} />
                </button>
                <button className="icon-button" type="button" onClick={() => onOpen(stay)} title={t("Detay")}>
                  <ReceiptText size={16} />
                </button>
                <button className="icon-button" type="button" onClick={() => onEdit(stay)} title={t("Düzenle")}>
                  <Pencil size={16} />
                </button>
                <button className="icon-button danger-icon" type="button" onClick={() => onDelete(stay)} title={t("Sil")}>
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
