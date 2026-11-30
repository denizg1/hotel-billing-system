import { UserPlus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api.js";
import { useLanguage } from "../i18n.jsx";

export default function CheckInForm({ rooms, currency, onCreated, onMessage, onCurrencyChange }) {
  const { language, t, money, errorMessage } = useLanguage();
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
  const [rateQuote, setRateQuote] = useState(null);
  const [rateError, setRateError] = useState(null);
  const currentRate = rateQuote?.quote === currency ? rateQuote : null;

  useEffect(() => {
    if (currency === "EUR") {
      setRateQuote({ quote: "EUR", rate: 1 });
      setRateError(null);
      return;
    }
    let current = true;
    setRateQuote(null);
    setRateError(null);
    api.getExchangeRate(currency)
      .then((quote) => { if (current) setRateQuote(quote); })
      .catch((error) => { if (current) setRateError(error.status === 404 ? "restart" : "unavailable"); });
    return () => { current = false; };
  }, [currency]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const roomNumber = form.roomNumber || availableRooms[0]?.roomNumber || "";
      const created = await api.checkIn({ ...form, roomNumber, currency });
      setForm({ customerName: "", phone: "", roomNumber: "", operatorNo: "", password: "" });
      onMessage(language === "en" ? `${created.cardNumber} assigned to ${created.customerName}` : `${created.customerName} için ${created.cardNumber} atandı`);
      onCreated(created.stayId);
    } catch (error) {
      onMessage(errorMessage(error));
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
          {t("Müşteri")}
          <input
            value={form.customerName}
            onChange={(event) => update("customerName", event.target.value)}
            placeholder={language === "en" ? "John Smith" : "Ahmet Yılmaz"}
            required
          />
        </label>
        <label>
          {t("Telefon")}
          <input
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="+90 555 000 00 00"
          />
        </label>
        <label>
          {t("Oda")}
          <select
            value={form.roomNumber}
            onChange={(event) => update("roomNumber", event.target.value)}
            required
          >
            <option value="">{t("Oda seç")}</option>
            {availableRooms.map((room) => (
              <option key={room.id} value={room.roomNumber}>
                {room.roomNumber} - {currentRate ? `${money(room.dailyPrice * currentRate.rate, currency)} / ${t("gece")}` : rateError ? t("Kur alınamadı") : t("Kur yükleniyor")}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Para birimi")}
          <select value={currency} onChange={(event) => onCurrencyChange(event.target.value)}>
            <option value="TRY">TRY - Turkish lira</option>
            <option value="EUR">EUR - Euro</option>
            <option value="USD">USD - US dollar</option>
          </select>
        </label>
        {currency !== "EUR" && <small>{rateError === "restart" ? t("Backend'i yeniden başlatın") : rateError ? t("Kur alınamadı") : currentRate?.date ? `ECB · ${currentRate.date}` : t("Kur yükleniyor")}</small>}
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
        <button className="primary-button" type="submit" disabled={saving || availableRooms.length === 0 || !currentRate}>
          <UserPlus size={18} />
          {saving ? t("Kaydediliyor") : "Check-in"}
        </button>
      </form>
    </section>
  );
}
