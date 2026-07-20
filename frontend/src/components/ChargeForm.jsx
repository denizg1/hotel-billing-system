import { CreditCard } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../services/api.js";

const serviceOptions = ["Spa", "Havuz", "Restoran", "Çamaşır", "Minibar", "Otopark"];

export default function ChargeForm({ activeStays, onCreated, onMessage }) {
  const [form, setForm] = useState({
    cardNumber: "",
    serviceName: "Spa",
    description: "",
    amount: "",
    operatorNo: "",
    password: ""
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const selectedExists = activeStays.some((stay) => stay.cardNumber === form.cardNumber);
    if (!selectedExists) {
      setForm((current) => ({ ...current, cardNumber: activeStays[0]?.cardNumber ?? "" }));
    }
  }, [activeStays, form.cardNumber]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.cardNumber) {
      onMessage("Harcama eklemek için aktif kart seç");
      return;
    }

    setSaving(true);
    try {
      const created = await api.addCharge({
        ...form,
        amount: Number(form.amount)
      });
      setForm((current) => ({
        ...current,
        description: "",
        amount: "",
        operatorNo: "",
        password: ""
      }));
      onMessage(`${created.serviceName} harcaması eklendi`);
      onCreated();
    } catch (error) {
      onMessage(error.message);
    } finally {
      setForm((current) => ({ ...current, operatorNo: "", password: "" }));
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Kart Okutma</h2>
      </div>
      <form className="form-stack" onSubmit={submit}>
        <label>
          Aktif Kart
          <select
            value={form.cardNumber}
            onChange={(event) => update("cardNumber", event.target.value)}
            required
          >
            <option value="">Kart seç</option>
            {activeStays.map((stay) => (
              <option key={stay.stayId} value={stay.cardNumber}>
                {stay.cardNumber} - Oda {stay.roomNumber} - {stay.customerName}
              </option>
            ))}
          </select>
        </label>
        <label>
          Hizmet
          <select
            value={form.serviceName}
            onChange={(event) => update("serviceName", event.target.value)}
          >
            {serviceOptions.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tutar
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={(event) => update("amount", event.target.value)}
            placeholder="750.00"
            required
          />
        </label>
        <label>
          Açıklama
          <input
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder="Masaj paketi, akşam yemeği..."
          />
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
        <button className="primary-button" type="submit" disabled={saving}>
          <CreditCard size={18} />
          {saving ? "Ekleniyor" : "Harcama Ekle"}
        </button>
      </form>
    </section>
  );
}
