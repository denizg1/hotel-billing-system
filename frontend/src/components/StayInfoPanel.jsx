import { Info, X } from "lucide-react";
import { useLanguage } from "../i18n.jsx";

export default function StayInfoPanel({ stay, onClose }) {
  const { language, t, date } = useLanguage();
  if (!stay) return null;

  return (
    <div className="modal-backdrop info-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal info-panel">
        <div className="panel-header">
          <h2>{t("Check-in Bilgisi")}</h2>
          <button className="icon-button" type="button" onClick={onClose} title={t("Kapat")}>
            <X size={18} />
          </button>
        </div>
        <div className="info-panel-body">
          <Info size={22} />
          <p>{language === "en" ? <><strong>Room {stay.roomNumber}</strong> was checked in by operator <strong>{stay.openedByOperatorNo ?? "-"}</strong> at <strong>{date(stay.checkIn)}</strong>.</> : <><strong>Oda {stay.roomNumber}</strong>, yetkili <strong>{stay.openedByOperatorNo ?? "-"}</strong> tarafından <strong>{date(stay.checkIn)}</strong> saatinde check-in yapıldı.</>}</p>
        </div>
      </section>
    </div>
  );
}
