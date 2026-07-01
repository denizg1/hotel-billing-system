import { History, Info, Pencil, ReceiptText, RefreshCw, Trash2 } from "lucide-react";

export default function PreviousStays({ stays, onRefresh, onOpen, onInfo, onEdit, onDelete }) {
  return (
    <section className="panel previous-stays">
      <div className="panel-header">
        <h2>Geçmiş Konaklamalar</h2>
        <button className="icon-button" type="button" onClick={onRefresh} title="Yenile">
          <RefreshCw size={18} />
        </button>
      </div>
      {stays.length === 0 ? (
        <div className="empty-state">Checkout edilmiş konaklama yok</div>
      ) : (
        <div className="history-list">
          {stays.map((stay) => (
            <article className="history-row" key={stay.stayId}>
              <History size={18} />
              <span>
                <strong>Oda {stay.roomNumber} · {stay.customerName}</strong>
                <small>{stay.cardNumber} · {formatDate(stay.checkIn)} - {formatDate(stay.checkOut)}</small>
              </span>
              <span>
                <small>{stay.nights} gece</small>
                <b>{formatMoney(stay.totalAmount)} TL</b>
              </span>
              <div className="row-actions">
                <button className="icon-button" type="button" onClick={() => onInfo(stay)} title="Bilgi">
                  <Info size={16} />
                </button>
                <button className="icon-button" type="button" onClick={() => onOpen(stay)} title="Detay">
                  <ReceiptText size={16} />
                </button>
                <button className="icon-button" type="button" onClick={() => onEdit(stay)} title="Düzenle">
                  <Pencil size={16} />
                </button>
                <button className="icon-button danger-icon" type="button" onClick={() => onDelete(stay)} title="Sil">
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

function formatMoney(value) {
  return Number(value ?? 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}
