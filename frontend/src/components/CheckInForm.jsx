import { UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { api } from "../services/api.js";

export default function CheckInForm({ rooms, onCreated, onMessage }) {
  const availableRooms = useMemo(
    () => rooms.filter((room) => room.status === "AVAILABLE"),
    [rooms]
  );
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    roomNumber: "",
    operatorNo: "",
    password: ""
  });
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const roomNumber = form.roomNumber || availableRooms[0]?.roomNumber || "";
      const created = await api.checkIn({ ...form, roomNumber });
      setForm({ customerName: "", phone: "", roomNumber: "", operatorNo: "", password: "" });
      onMessage(`${created.customerName} için ${created.cardNumber} atandı`);
      onCreated(created.stayId);
    } catch (error) {
      onMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Check-in</h2>
      </div>
      <form className="form-stack" onSubmit={submit}>
        <label>
          Müşteri
          <input
            value={form.customerName}
            onChange={(event) => update("customerName", event.target.value)}
            placeholder="Ahmet Yılmaz"
            required
          />
        </label>
        <label>
          Telefon
          <input
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="+90 555 000 00 00"
          />
        </label>
        <label>
          Oda
          <select
            value={form.roomNumber}
            onChange={(event) => update("roomNumber", event.target.value)}
            required
          >
            <option value="">Oda seç</option>
            {availableRooms.map((room) => (
              <option key={room.id} value={room.roomNumber}>
                {room.roomNumber} - {formatMoney(room.dailyPrice)} TL/gece
              </option>
            ))}
          </select>
        </label>
        <label>
          Yetkili No
          <input
            value={form.operatorNo}
            onChange={(event) => update("operatorNo", event.target.value)}
            placeholder="Yetkili no: 0000"
            required
          />
        </label>
        <label>
          Şifre
          <input
            type="password"
            value={form.password}
            onChange={(event) => update("password", event.target.value)}
            placeholder="Şifre: 0000"
            required
          />
        </label>
        <button className="primary-button" type="submit" disabled={saving || availableRooms.length === 0}>
          <UserPlus size={18} />
          {saving ? "Kaydediliyor" : "Check-in"}
        </button>
      </form>
    </section>
  );
}

function formatMoney(value) {
  return Number(value ?? 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
