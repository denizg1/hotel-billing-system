import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "../i18n.jsx";

const serviceOptions = ["Spa", "Havuz", "Restoran", "Çamaşır", "Minibar", "Otopark"];

export default function ChargeEditModal({ charge, currency = "TRY", onClose, onSave }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    serviceName: "Spa",
    description: "",
    amount: ""
  });

  useEffect(() => {
    if (charge) {
      setForm({
        serviceName: charge.serviceName ?? "Spa",
        description: charge.description ?? "",
        amount: charge.amount ?? ""
      });
    }
  }, [charge]);

  if (!charge) return null;

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSave(charge, {
      serviceName: form.serviceName,
      description: form.description,
      amount: Number(form.amount)
    });
  }

  return (
    <div className="modal-backdrop">
      <section className="modal">
        <div className="panel-header">
          <h2>{t("Harcama Düzenle")}</h2>
          <button className="icon-button" type="button" onClick={onClose} title={t("Kapat")}>
            <X size={18} />
          </button>
        </div>
        <form className="form-stack" onSubmit={submit}>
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
            {t("Tutar")} ({currency})
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={(event) => update("amount", event.target.value)}
              required
            />
          </label>
          <label>
            {t("Açıklama")}
            <input
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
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
