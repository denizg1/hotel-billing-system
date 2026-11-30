import { CreditCard } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../services/api.js";
import { useLanguage } from "../i18n.jsx";

const serviceOptions = ["Spa", "Havuz", "Restoran", "Çamaşır", "Minibar", "Otopark"];

export default function ChargeForm({ activeStays, draftCurrency, onCreated, onMessage }) {
  const { language, t, errorMessage } = useLanguage();
  const [form, setForm] = useState({
    cardNumber: "",
    serviceName: "Spa",
    description: "",
    amount: "",
    operatorNo: "",
    password: ""
  });
  const [saving, setSaving] = useState(false);
  const selectedStay = activeStays.find((stay) => stay.cardNumber === form.cardNumber);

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
      onMessage(t("Harcama eklemek için aktif kart seç"));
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
      onMessage(language === "en" ? `${t(created.serviceName)} charge added` : `${created.serviceName} harcaması eklendi`);
      onCreated();
    } catch (error) {
      onMessage(errorMessage(error));
    } finally {
      setForm((current) => ({ ...current, operatorNo: "", password: "" }));
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{t("Kart Okutma")}</h2>
      </div>
      <form className="form-stack" onSubmit={submit}>
        <label>
          {t("Aktif Kart")}
          <select
            value={form.cardNumber}
            onChange={(event) => update("cardNumber", event.target.value)}
            required
          >
            <option value="">{t("Kart seç")}</option>
            {activeStays.map((stay) => (
              <option key={stay.stayId} value={stay.cardNumber}>
                {stay.cardNumber} - {t("Oda")} {stay.roomNumber} - {stay.customerName}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Hizmet")}
          <select
            value={form.serviceName}
            onChange={(event) => update("serviceName", event.target.value)}
          >
            {serviceOptions.map((service) => (
              <option key={service} value={service}>
                {t(service)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Tutar")} ({selectedStay?.currency ?? draftCurrency})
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
          {t("Açıklama")}
          <input
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder={t("Masaj paketi, akşam yemeği...")}
          />
        </label>
        <label>
          {t("Yetkili No")}
          <input
            value={form.operatorNo}
            onChange={(event) => update("operatorNo", event.target.value)}
            placeholder={t("Yetkili no: 0000")}
            required
          />
        </label>
        <label>
          {t("Şifre")}
          <input
            type="password"
            value={form.password}
            onChange={(event) => update("password", event.target.value)}
            placeholder={t("Şifre: 0000")}
            required
          />
        </label>
        <button className="primary-button" type="submit" disabled={saving}>
          <CreditCard size={18} />
          {saving ? t("Ekleniyor") : t("Harcama Ekle")}
        </button>
      </form>
    </section>
  );
}
