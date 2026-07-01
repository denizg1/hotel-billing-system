import { useEffect, useState } from "react";
import { BedDouble, History, Pencil, Trash2 } from "lucide-react";
import ActiveStays from "./components/ActiveStays.jsx";
import AuditLogPanel from "./components/AuditLogPanel.jsx";
import AuthorizationModal from "./components/AuthorizationModal.jsx";
import ChargeEditModal from "./components/ChargeEditModal.jsx";
import ChargeForm from "./components/ChargeForm.jsx";
import CheckInForm from "./components/CheckInForm.jsx";
import HistorySummaryModal from "./components/HistorySummaryModal.jsx";
import PreviousStays from "./components/PreviousStays.jsx";
import RoomStatusPanel from "./components/RoomStatusPanel.jsx";
import StayInfoPanel from "./components/StayInfoPanel.jsx";
import StayEditModal from "./components/StayEditModal.jsx";
import SummaryPanel from "./components/SummaryPanel.jsx";
import { api } from "./services/api.js";

export default function App() {
  const [rooms, setRooms] = useState([]);
  const [stays, setStays] = useState([]);
  const [previousStays, setPreviousStays] = useState([]);
  const [selectedStayId, setSelectedStayId] = useState(null);
  const [summary, setSummary] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [view, setView] = useState("active");
  const [editingStay, setEditingStay] = useState(null);
  const [editingCharge, setEditingCharge] = useState(null);
  const [historySummary, setHistorySummary] = useState(null);
  const [authorizationRequest, setAuthorizationRequest] = useState(null);
  const [infoStay, setInfoStay] = useState(null);
  const [auditMode, setAuditMode] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  async function loadDashboard(nextSelectedStayId = selectedStayId) {
    setLoading(true);
    try {
      const [roomResult, stayResult, previousStayResult] = await Promise.allSettled([
        api.getRooms(),
        api.getActiveStays(),
        api.getPreviousStays()
      ]);

      const roomData = roomResult.status === "fulfilled" ? roomResult.value : [];
      const stayData = stayResult.status === "fulfilled" ? stayResult.value : [];
      const previousStayData = previousStayResult.status === "fulfilled" ? previousStayResult.value : [];

      setRooms(roomData);
      setStays(stayData);
      setPreviousStays(previousStayData);

      const validSelected = nextSelectedStayId != null
        && stayData.some((stay) => stay.stayId === nextSelectedStayId);
      const resolvedStayId = validSelected ? nextSelectedStayId : null;
      setSelectedStayId(resolvedStayId);

      if (resolvedStayId) {
        setSummary(await api.getStaySummary(resolvedStayId));
      } else {
        setSummary(null);
      }

      const failedRequest = [roomResult, stayResult, previousStayResult]
        .find((result) => result.status === "rejected");
      if (failedRequest) {
        setMessage(failedRequest.reason?.message ?? "Bazı veriler yüklenemedi");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function selectStay(stayId) {
    setSelectedStayId(stayId);
    try {
      setSummary(await api.getStaySummary(stayId));
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function checkout(payload) {
    if (!selectedStayId || checkingOut) return;
    setCheckingOut(true);
    try {
      const invoice = await api.checkout(selectedStayId, payload);
      setMessage(`Fatura #${invoice.invoiceId} oluşturuldu: ${formatMoney(invoice.totalAmount)} TL`);
      await loadDashboard(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setCheckingOut(false);
    }
  }

  async function saveStay(stay, payload) {
    try {
      await api.updateStay(stay.stayId, {
        ...payload,
        ...(stay.credentials ?? {})
      });
      setMessage("Konaklama güncellendi");
      setEditingStay(null);
      await loadDashboard(selectedStayId);
      if (historySummary?.stayId === stay.stayId) {
        setHistorySummary(await api.getStaySummary(stay.stayId));
      }
      await refreshAuditLogs();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteStay(stay, credentials) {
    try {
      await api.deleteStay(stay.stayId, credentials);
      setMessage("Konaklama silindi");
      if (historySummary?.stayId === stay.stayId) {
        setHistorySummary(null);
      }
      await loadDashboard(selectedStayId === stay.stayId ? null : selectedStayId);
      await refreshAuditLogs();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function editCharge(charge, stayId = selectedStayId, credentials) {
    setEditingCharge({ ...charge, stayId, credentials });
  }

  function requestAuthorization(message, onAuthorized) {
    setAuthorizationRequest({ message, onAuthorized });
  }

  function authorizeEditStay(stay) {
    requestAuthorization("Düzenlemek istiyor musunuz?", (credentials) =>
      setEditingStay({ ...stay, credentials })
    );
  }

  function authorizeDeleteStay(stay) {
    requestAuthorization("Silmek istiyor musunuz?", (credentials) => deleteStay(stay, credentials));
  }

  function authorizeEditCharge(charge, stayId = selectedStayId) {
    requestAuthorization("Düzenlemek istiyor musunuz?", (credentials) =>
      editCharge(charge, stayId, credentials)
    );
  }

  function authorizeDeleteCharge(charge) {
    requestAuthorization("Silmek istiyor musunuz?", (credentials) => deleteCharge(charge, credentials));
  }

  function completeAuthorization(credentials) {
    const onAuthorized = authorizationRequest?.onAuthorized;
    setAuthorizationRequest(null);
    onAuthorized?.(credentials);
  }

  async function saveCharge(charge, payload) {
    try {
      await api.updateCharge(charge.id, {
        ...payload,
        ...(charge.credentials ?? {})
      });
      setMessage("Harcama güncellendi");
      setEditingCharge(null);
      await loadDashboard(selectedStayId);
      if (historySummary?.stayId === charge.stayId) {
        setHistorySummary(await api.getStaySummary(charge.stayId));
      }
      await refreshAuditLogs();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteCharge(charge, credentials) {
    try {
      await api.deleteCharge(charge.id, credentials);
      setMessage("Harcama silindi");
      await loadDashboard(selectedStayId);
      if (historySummary?.stayId === charge.stayId) {
        setHistorySummary(await api.getStaySummary(charge.stayId));
      }
      await refreshAuditLogs();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function openHistorySummary(stay) {
    try {
      setHistorySummary(await api.getStaySummary(stay.stayId));
    } catch (error) {
      setMessage(error.message);
    }
  }

  function showStayInfo(stay) {
    setInfoStay(stay);
  }

  async function openAuditLogs(mode) {
    setAuditMode(mode);
    setAuditLoading(true);
    try {
      setAuditLogs(await api.getAuditLogs(mode));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setAuditLoading(false);
    }
  }

  async function refreshAuditLogs() {
    if (!auditMode) return;
    setAuditLogs(await api.getAuditLogs(auditMode));
  }

  function closeAuditLogs() {
    setAuditMode(null);
    setAuditLogs([]);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <h1>Hotel Billing</h1>
          <p>Konaklama bazlı kart okutma ve checkout yönetimi</p>
        </div>
        <div className="topbar-actions">
          {view === "active" ? (
            <button className="secondary-button" type="button" onClick={() => setView("history")}>
              <History size={18} />
              Geçmiş Konaklamalar
            </button>
          ) : (
            <button className="secondary-button" type="button" onClick={() => setView("active")}>
              <BedDouble size={18} />
              Aktif Konaklamalar
            </button>
          )}
          <div className="status-pill">
            {loading
              ? "Yükleniyor"
              : view === "active"
                ? `${stays.length} aktif konaklama`
                : `${previousStays.length} geçmiş konaklama`}
          </div>
        </div>
      </header>

      {message ? (
        <button className="toast" type="button" onClick={() => setMessage("")}>
          {message}
        </button>
      ) : null}

      {view === "active" ? (
        <div className="dashboard-grid">
          <aside className="side-stack">
            <CheckInForm
              rooms={rooms}
              onMessage={setMessage}
              onCreated={() => loadDashboard(null)}
            />
            <ChargeForm
              activeStays={stays}
              onMessage={setMessage}
              onCreated={() => loadDashboard(selectedStayId)}
            />
            <RoomStatusPanel
              rooms={rooms}
              onMessage={setMessage}
              onChanged={() => loadDashboard(selectedStayId)}
            />
          </aside>

          <ActiveStays
            stays={stays}
            selectedStayId={selectedStayId}
            onSelect={selectStay}
            onRefresh={() => loadDashboard(selectedStayId)}
            onInfo={showStayInfo}
            onEdit={authorizeEditStay}
            onDelete={authorizeDeleteStay}
          />

          <SummaryPanel
            summary={summary}
            onCheckout={checkout}
            checkingOut={checkingOut}
            onEdit={authorizeEditStay}
            onDelete={authorizeDeleteStay}
            onEditCharge={authorizeEditCharge}
            onDeleteCharge={authorizeDeleteCharge}
          />
        </div>
      ) : (
        <div className="history-screen">
          <div className="history-actions">
            <button className="secondary-button" type="button" onClick={() => openAuditLogs("DELETE")}>
              <Trash2 size={18} />
              Silinenler
            </button>
            <button className="secondary-button" type="button" onClick={() => openAuditLogs("UPDATE")}>
              <Pencil size={18} />
              Düzeltmeler
            </button>
          </div>
          {auditMode ? (
            <AuditLogPanel
              title={auditMode === "DELETE" ? "Silinenler" : "Düzeltmeler"}
              logs={auditLogs}
              loading={auditLoading}
              onClose={closeAuditLogs}
            />
          ) : null}
          <PreviousStays
            stays={previousStays}
            onRefresh={() => loadDashboard(selectedStayId)}
            onOpen={openHistorySummary}
            onInfo={showStayInfo}
            onEdit={authorizeEditStay}
            onDelete={authorizeDeleteStay}
          />
        </div>
      )}

      <HistorySummaryModal
        summary={historySummary}
        onClose={() => setHistorySummary(null)}
        onEditStay={authorizeEditStay}
        onDeleteStay={authorizeDeleteStay}
        onEditCharge={authorizeEditCharge}
        onDeleteCharge={authorizeDeleteCharge}
      />

      <StayInfoPanel
        stay={infoStay}
        onClose={() => setInfoStay(null)}
      />

      <AuthorizationModal
        request={authorizationRequest}
        onClose={() => setAuthorizationRequest(null)}
        onAuthorize={completeAuthorization}
      />

      <StayEditModal
        stay={editingStay}
        rooms={rooms}
        onClose={() => setEditingStay(null)}
        onSave={saveStay}
      />
      <ChargeEditModal
        charge={editingCharge}
        onClose={() => setEditingCharge(null)}
        onSave={saveCharge}
      />
    </main>
  );
}

function formatMoney(value) {
  return Number(value ?? 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
