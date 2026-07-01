import { ClipboardList, X } from "lucide-react";

export default function AuditLogPanel({ title, logs, loading, onClose }) {
  return (
    <section className="panel audit-panel">
      <div className="panel-header">
        <h2>{title}</h2>
        <div className="panel-header-actions">
          <ClipboardList size={20} />
          {onClose ? (
            <button className="icon-button" type="button" onClick={onClose} title="Kapat">
              <X size={18} />
            </button>
          ) : null}
        </div>
      </div>
      {loading ? (
        <div className="empty-state">Loglar yükleniyor</div>
      ) : logs.length === 0 ? (
        <div className="empty-state">Kayıt yok</div>
      ) : (
        <div className="audit-list">
          {logs.map((log) => (
            <article className="audit-row" key={log.id}>
              <span>
                <strong>{log.message}</strong>
                <small>
                  {formatDate(log.createdAt)} · Yetkili {log.operatorNo}
                </small>
              </span>
              <b>{log.roomNumber ? `Oda ${log.roomNumber}` : log.targetType}</b>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date(value));
}
