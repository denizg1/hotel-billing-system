import { ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function AuthorizationModal({ request, onClose, onAuthorize }) {
  const [operatorNo, setOperatorNo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (request) {
      setOperatorNo("");
      setPassword("");
      setError("");
    }
  }, [request]);

  if (!request) return null;

  function submit(event) {
    event.preventDefault();
    if (!isAuthorized(operatorNo, password)) {
      setError("Yetkili no veya şifre hatalı");
      setOperatorNo("");
      setPassword("");
      return;
    }

    const credentials = { operatorNo, password };
    setOperatorNo("");
    setPassword("");
    setError("");
    onAuthorize(credentials);
  }

  return (
    <div className="modal-backdrop">
      <section className="modal">
        <div className="panel-header">
          <h2>Yetkilendirme</h2>
          <button className="icon-button" type="button" onClick={onClose} title="Kapat">
            <X size={18} />
          </button>
        </div>
        <form className="form-stack" onSubmit={submit}>
          <p className="auth-question">{request.message}</p>
          <label>
            Yetkili No
            <input
              autoFocus
              value={operatorNo}
              onChange={(event) => setOperatorNo(event.target.value)}
              placeholder="Yetkili no: 0000"
            />
          </label>
          <label>
            Şifre
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Şifre: 0000"
            />
          </label>
          {error ? <div className="error-text">{error}</div> : null}
          <div className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>
              Vazgeç
            </button>
            <button className="primary-button" type="submit">
              <ShieldCheck size={18} />
              Yetki Ver
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function isAuthorized(operatorNo, password) {
  return operatorNo === "0000" && password === "0000";
}
