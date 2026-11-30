import { Check, Sparkles } from "lucide-react";
import { useMemo } from "react";
import { api } from "../services/api.js";
import { useLanguage } from "../i18n.jsx";

export default function RoomStatusPanel({ rooms, onChanged, onMessage }) {
  const { language, t, errorMessage } = useLanguage();
  const floors = useMemo(() => {
    const grouped = new Map();
    rooms.forEach((room) => {
      const floor = room.roomNumber?.slice(0, 1) || "-";
      grouped.set(floor, [...(grouped.get(floor) ?? []), room]);
    });

    return [...grouped.entries()]
      .sort(([firstFloor], [secondFloor]) => floorSort(firstFloor, secondFloor))
      .map(([floor, floorRooms]) => ({
        floor,
        rooms: [...floorRooms].sort((firstRoom, secondRoom) =>
          firstRoom.roomNumber.localeCompare(secondRoom.roomNumber, "tr", { numeric: true })
        )
      }));
  }, [rooms]);

  async function markAvailable(room) {
    try {
      await api.markRoomAvailable(room.id);
      onMessage(language === "en" ? `Room ${room.roomNumber} marked available` : `Oda ${room.roomNumber} müsait olarak işaretlendi`);
      onChanged();
    } catch (error) {
      onMessage(errorMessage(error));
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{t("Oda Durumu")}</h2>
      </div>
      <div className="room-list">
        {floors.map(({ floor, rooms: floorRooms }) => (
          <div className="room-floor" key={floor}>
            <span className="room-floor-label">{floor}</span>
            <div className="room-floor-rooms">
              {floorRooms.map((room) => (
                <div className="room-row" data-status={room.status} key={room.id} title={statusLabel(room.status, t)}>
                  <span>
                    <strong>{room.roomNumber}</strong>
                    <small>{statusLabel(room.status, t)}</small>
                  </span>
                  {room.status === "CLEANING" ? (
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => markAvailable(room)}
                      title={t("Müsait yap")}
                    >
                      <Check size={14} />
                    </button>
                  ) : (
                    <Sparkles size={14} className={room.status === "AVAILABLE" ? "ok-icon" : "busy-icon"} />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function statusLabel(status, t) {
  if (status === "AVAILABLE") return t("Müsait");
  if (status === "OCCUPIED") return t("Dolu");
  if (status === "CLEANING") return t("Temizlikte");
  return status;
}

function floorSort(firstFloor, secondFloor) {
  const firstNumber = Number(firstFloor);
  const secondNumber = Number(secondFloor);
  if (Number.isFinite(firstNumber) && Number.isFinite(secondNumber)) {
    return firstNumber - secondNumber;
  }
  return firstFloor.localeCompare(secondFloor, "tr", { numeric: true });
}
