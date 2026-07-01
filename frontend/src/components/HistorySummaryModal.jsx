import { Pencil, ReceiptText, Trash2, X } from "lucide-react";

export default function HistorySummaryModal({
  summary,
  onClose,
  onEditStay,
  onDeleteStay,
  onEditCharge,
  onDeleteCharge
}) {
  if (!summary) return null;

  return (
    <div className="modal-backdrop">
      <section className="modal modal-wide">
        <div className="panel-header">
          <div>
            <h2>Geçmiş Detay</h2>
            <p>Checkout edilmiş konaklama ve harcama kalemleri</p>
          </div>
          <div className="row-actions">
            <button className="icon-button" type="button" onClick={() => onEditStay(summary)} title="Konaklamayı düzenle">
              <Pencil size={16} />
            </button>
            <button className="icon-button danger-icon" type="button" onClick={() => onDeleteStay(summary)} title="Konaklamayı sil">
              <Trash2 size={16} />
            </button>
            <button className="icon-button" type="button" onClick={onClose} title="Kapat">
              <X size={18} />
            </button>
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
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => onEditCharge(charge, summary.stayId)}
                  title="Harcama düzenle"
                >
                  <Pencil size={16} />
                </button>
                <button
                  className="icon-button danger-icon"
                  type="button"
                  onClick={() => onDeleteCharge({ ...charge, stayId: summary.stayId })}
                  title="Harcama sil"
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
      </section>
    </div>
  );
}

function formatMoney(value) {
  return Number(value ?? 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
