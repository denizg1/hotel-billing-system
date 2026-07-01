import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export default function StayEditModal({ stay, rooms, onClose, onSave }) {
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
          <h2>Konaklama Düzenle</h2>
          <button className="icon-button" type="button" onClick={onClose} title="Kapat">
            <X size={18} />
          </button>
        </div>
        <form className="form-stack" onSubmit={submit}>
          <label>
            Müşteri
            <input
              value={form.customerName}
              onChange={(event) => update("customerName", event.target.value)}
              required
            />
          </label>
          <label>
            Telefon
            <input
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
            />
          </label>
          <label>
            Oda
            <select
              value={form.roomNumber}
              onChange={(event) => update("roomNumber", event.target.value)}
              required
            >
              {selectableRooms.map((room) => (
                <option key={room.id} value={room.roomNumber}>
                  {room.roomNumber} - {statusLabel(room.status)}
                </option>
              ))}
            </select>
          </label>
          <div className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>
              Vazgeç
            </button>
            <button className="primary-button" type="submit">
              Kaydet
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function statusLabel(status) {
  if (status === "AVAILABLE") return "Müsait";
  if (status === "OCCUPIED") return "Dolu";
  if (status === "CLEANING") return "Temizlikte";
  return status;
}
