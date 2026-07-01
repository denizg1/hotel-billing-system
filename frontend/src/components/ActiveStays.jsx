import { useState } from "react";
import { BedDouble, Info, Pencil, RefreshCw, Search, Trash2 } from "lucide-react";

export default function ActiveStays({ stays, selectedStayId, onSelect, onRefresh, onInfo, onEdit, onDelete }) {
  const [roomQuery, setRoomQuery] = useState("");

  const query = roomQuery.trim().toLowerCase();
  const filteredStays = query
    ? stays.filter((stay) => String(stay.roomNumber ?? "").toLowerCase().includes(query))
    : stays;

  return (
    <section className="panel active-stays">
      <div className="panel-header">
        <h2>Aktif Konaklamalar</h2>
        <div className="room-search">
          <Search size={16} />
          <input
            type="text"
            inputMode="numeric"
            value={roomQuery}
            onChange={(event) => setRoomQuery(event.target.value)}
            placeholder="Oda no ile ara"
            aria-label="Oda numarası ile ara"
          />
        </div>
        <button className="icon-button" type="button" onClick={onRefresh} title="Yenile">
          <RefreshCw size={18} />
        </button>
      </div>
      <div className="stay-list">
        {filteredStays.length === 0 ? (
          <div className="empty-state">
            {stays.length === 0 ? "Aktif konaklama yok" : "Oda bulunamadı"}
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
                  <strong>Oda {stay.roomNumber}</strong>
                  <small>{stay.customerName} · {stay.cardNumber}</small>
                </span>
              </button>
              <b>{formatMoney(stay.currentTotal)} TL</b>
              <div className="row-actions">
                <button className="icon-button" type="button" onClick={() => onInfo(stay)} title="Bilgi">
                  <Info size={16} />
                </button>
                <button className="icon-button" type="button" onClick={() => onEdit(stay)} title="Düzenle">
                  <Pencil size={16} />
                </button>
                <button className="icon-button danger-icon" type="button" onClick={() => onDelete(stay)} title="Sil">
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

function formatMoney(value) {
  return Number(value ?? 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
