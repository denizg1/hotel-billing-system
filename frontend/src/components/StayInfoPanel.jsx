import { Info, X } from "lucide-react";

export default function StayInfoPanel({ stay, onClose }) {
  if (!stay) return null;

  return (
    <div className="modal-backdrop info-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal info-panel">
        <div className="panel-header">
          <h2>Check-in Bilgisi</h2>
          <button className="icon-button" type="button" onClick={onClose} title="Kapat">
            <X size={18} />
          </button>
        </div>
        <div className="info-panel-body">
          <Info size={22} />
          <p>
            <strong>Oda {stay.roomNumber}</strong>, yetkili{" "}
            <strong>{stay.openedByOperatorNo ?? "-"}</strong> tarafından{" "}
            <strong>{formatDate(stay.checkIn)}</strong> saatinde check-in yapıldı.
          </p>
        </div>
      </section>
    </div>
  );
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
