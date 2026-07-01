const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {})
    },
    ...options
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message ?? `${data?.error ?? "İşlem tamamlanamadı"} (${response.status})`);
  }

  return data;
}

export const api = {
  getRooms: () => request("/rooms"),
  getActiveStays: () => request("/stays/active"),
  getPreviousStays: () => request("/stays/previous"),
  getStaySummary: (stayId) => request(`/stays/${stayId}/summary`),
  getAuditLogs: (actionType) => request(`/audit-logs?actionType=${encodeURIComponent(actionType)}`),
  updateStay: (stayId, payload) =>
    request(`/stays/${stayId}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    }),
  deleteStay: (stayId, credentials) =>
    request(`/stays/${stayId}?${credentialQuery(credentials)}`, {
      method: "DELETE"
    }),
  updateCharge: (chargeId, payload) =>
    request(`/charges/${chargeId}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    }),
  deleteCharge: (chargeId, credentials) =>
    request(`/charges/${chargeId}?${credentialQuery(credentials)}`, {
      method: "DELETE"
    }),
  checkIn: (payload) =>
    request("/check-in", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  addCharge: (payload) =>
    request("/card-swipes/charge", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  checkout: (stayId, payload) =>
    request(`/stays/${stayId}/checkout`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  markRoomAvailable: (roomId) =>
    request(`/rooms/${roomId}/available`, {
      method: "POST"
    })
};

function credentialQuery(credentials) {
  const params = new URLSearchParams({
    operatorNo: credentials?.operatorNo ?? "",
    password: credentials?.password ?? ""
  });
  return params.toString();
}
