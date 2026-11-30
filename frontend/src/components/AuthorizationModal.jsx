import { ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "../i18n.jsx";
import { api } from "../services/api.js";

export default function AuthorizationModal({ request, onClose, onAuthorize }) {
  const { t, errorMessage } = useLanguage();
  const [operatorNo, setOperatorNo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (request) {
      setOperatorNo("");
      setPassword("");
      setError("");
    }
  }, [request]);

  if (!request) return null;

  async function submit(event) {
    event.preventDefault();
    const credentials = { operatorNo, password };
    setVerifying(true);
    try {
      await api.verifyOperator(credentials);
      setOperatorNo("");
      setPassword("");
      setError("");
      onAuthorize(credentials);
    } catch (verificationError) {
      setError(errorMessage(verificationError));
      setPassword("");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <section className="modal">
        <div className="panel-header">
          <h2>{t("Yetkilendirme")}</h2>
          <button className="icon-button" type="button" onClick={onClose} title={t("Kapat")}>
            <X size={18} />
          </button>
        </div>
        <form className="form-stack" onSubmit={submit}>
          <p className="auth-question">{request.message}</p>
          <label>
            {t("Yetkili No")}
            <input
              autoFocus
              value={operatorNo}
              onChange={(event) => setOperatorNo(event.target.value)}
              placeholder={t("Yetkili no: 0000")}
              required
            />
          </label>
          <label>
            {t("Şifre")}
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t("Şifre: 0000")}
              required
            />
          </label>
          {error ? <div className="error-text">{error}</div> : null}
          <div className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>
              {t("Vazgeç")}
            </button>
            <button className="primary-button" type="submit" disabled={verifying}>
              <ShieldCheck size={18} />
              {t("Yetki Ver")}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
