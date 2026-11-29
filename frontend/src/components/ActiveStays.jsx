import { useState } from "react";
import { BedDouble, Info, Pencil, RefreshCw, Search, Trash2 } from "lucide-react";
import { useLanguage } from "../i18n.jsx";

export default function ActiveStays({ stays, selectedStayId, onSelect, onRefresh, onInfo, onEdit, onDelete }) {
  const { t, money } = useLanguage();
  const [roomQuery, setRoomQuery] = useState("");

  const query = roomQuery.trim().toLowerCase();
  const filteredStays = query
    ? stays.filter((stay) => String(stay.roomNumber ?? "").toLowerCase().includes(query))
    : stays;

  return (
    <section className="panel active-stays">
      <div className="panel-header">
        <h2>{t("Aktif Konaklamalar")}</h2>
        <div className="room-search">
          <Search size={16} />
          <input
            type="text"
            inputMode="numeric"
            value={roomQuery}
            onChange={(event) => setRoomQuery(event.target.value)}
            placeholder={t("Oda no ile ara")}
            aria-label={t("Oda numarası ile ara")}
          />
        </div>
        <button className="icon-button" type="button" onClick={onRefresh} title={t("Yenile")}>
          <RefreshCw size={18} />
        </button>
      </div>
      <div className="stay-list">
        {filteredStays.length === 0 ? (
          <div className="empty-state">
            {stays.length === 0 ? t("Aktif konaklama yok") : t("Oda bulunamadı")}
          </div>
        ) : (
          filteredStays.map((stay) => (
            <article
              key={stay.stayId}
              className={`stay-row ${selectedStayId === stay.stayId ? "selected" : ""}`}
            >
              <button className="stay-select" type="button" onClick={() => onSelect(stay.stayId)}>
                <BedDouble size={18} />
                <span>
                  <strong>{t("Oda")} {stay.roomNumber}</strong>
                  <small>{stay.customerName} · {stay.cardNumber}</small>
                </span>
              </button>
              <b>{money(stay.currentTotal, stay.currency)}</b>
              <div className="row-actions">
                <button className="icon-button" type="button" onClick={() => onInfo(stay)} title={t("Bilgi")}>
                  <Info size={16} />
                </button>
                <button className="icon-button" type="button" onClick={() => onEdit(stay)} title={t("Düzenle")}>
                  <Pencil size={16} />
                </button>
                <button className="icon-button danger-icon" type="button" onClick={() => onDelete(stay)} title={t("Sil")}>
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
