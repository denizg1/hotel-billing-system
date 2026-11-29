import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../i18n.jsx";

export default function StayEditModal({ stay, rooms, onClose, onSave }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    roomNumber: ""
  });

  const selectableRooms = useMemo(() => {
    if (!stay) return [];
    return rooms.filter(
      (room) => room.status === "AVAILABLE" || room.roomNumber === stay.roomNumber
    );
  }, [rooms, stay]);

  useEffect(() => {
    if (stay) {
      setForm({
        customerName: stay.customerName ?? "",
        phone: stay.phone ?? "",
        roomNumber: stay.roomNumber ?? ""
      });
    }
  }, [stay]);

  if (!stay) return null;

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSave(stay, {
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      roomNumber: form.roomNumber
    });
  }

  return (
    <div className="modal-backdrop">
      <section className="modal">
        <div className="panel-header">
          <h2>{t("Konaklama Düzenle")}</h2>
          <button className="icon-button" type="button" onClick={onClose} title={t("Kapat")}>
            <X size={18} />
          </button>
        </div>
        <form className="form-stack" onSubmit={submit}>
          <label>
            {t("Müşteri")}
            <input
              value={form.customerName}
              onChange={(event) => update("customerName", event.target.value)}
              required
            />
          </label>
          <label>
            {t("Telefon")}
            <input
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
            />
          </label>
          <label>
            {t("Oda")}
            <select
              value={form.roomNumber}
              onChange={(event) => update("roomNumber", event.target.value)}
              required
            >
              {selectableRooms.map((room) => (
                <option key={room.id} value={room.roomNumber}>
                  {room.roomNumber} - {statusLabel(room.status, t)}
                </option>
              ))}
            </select>
          </label>
          <div className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>
              {t("Vazgeç")}
            </button>
            <button className="primary-button" type="submit">
              {t("Kaydet")}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function statusLabel(status, t) {
  if (status === "AVAILABLE") return t("Müsait");
  if (status === "OCCUPIED") return t("Dolu");
  if (status === "CLEANING") return t("Temizlikte");
  return status;
}
