import { ClipboardList, X } from "lucide-react";
import { useLanguage } from "../i18n.jsx";

export default function AuditLogPanel({ title, logs, loading, onClose }) {
  const { t, date, auditMessage } = useLanguage();
  return (
    <section className="panel audit-panel">
      <div className="panel-header">
        <h2>{title}</h2>
        <div className="panel-header-actions">
          <ClipboardList size={20} />
          {onClose ? (
            <button className="icon-button" type="button" onClick={onClose} title={t("Kapat")}>
              <X size={18} />
            </button>
          ) : null}
        </div>
      </div>
      {loading ? (
        <div className="empty-state">{t("Loglar yükleniyor")}</div>
      ) : logs.length === 0 ? (
        <div className="empty-state">{t("Kayıt yok")}</div>
      ) : (
        <div className="audit-list">
          {logs.map((log) => (
            <article className="audit-row" key={log.id}>
              <span>
                <strong>{auditMessage(log)}</strong>
                <small>
                  {date(log.createdAt)} · {t("Yetkili")} {log.operatorNo}
                </small>
              </span>
              <b>{log.roomNumber ? `${t("Oda")} ${log.roomNumber}` : log.targetType}</b>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
