const apiErrors = {
  "Oda bulunamadı": "Room not found",
  "Bu oda şu anda müsait değil": "This room is not available",
  "Geçersiz para birimi": "Invalid currency",
  "Aktif oda kartı bulunamadı": "Active room card not found",
  "Bu konaklama aktif değil": "This stay is not active",
  "Konaklama bulunamadı": "Stay not found",
  "Harcama kalemi bulunamadı": "Charge not found",
  "Checkout için yetkili bilgisi gerekli": "Operator credentials are required for checkout",
  "Bu konaklama zaten kapatılmış": "This stay has already been checked out",
  "Bu konaklama için fatura zaten oluşturulmuş": "An invoice already exists for this stay",
  "Yalnızca temizlikteki oda müsait yapılabilir": "Only a room being cleaned can be marked available",
  "Yeni oda bulunamadı": "New room not found",
  "Yeni oda şu anda müsait değil": "The new room is not available",
  "Yetkili no veya şifre hatalı": "Invalid operator number or password",
  "Yönetici yetkisi gerekli": "Administrator access is required",
  "Yetkili no veya şifre geçersiz": "Invalid operator number or password",
  "Yetkili no zaten kayıtlı": "Operator number is already registered",
  "Döviz kuru alınamadı": "Exchange rate unavailable"
};

const fields = {
  customerName: "Guest name",
  phone: "Phone",
  roomNumber: "Room number",
  operatorNo: "Operator number",
  password: "Password",
  adminNo: "Administrator number",
  adminPassword: "Administrator password",
  cardNumber: "Card number",
  serviceName: "Service",
  amount: "Amount"
};

const constraints = {
  "must not be blank": "is required",
  "must not be null": "is required",
  "must be greater than 0": "must be greater than zero"
};

export function localizeError(error, language) {
  const message = error?.message ?? "";
  if (language !== "en") return message || "İşlem tamamlanamadı";
  if (apiErrors[message]) return apiErrors[message];

  const validation = message.split(", ").map((part) => {
    const match = part.match(/^(\w+) (must not be blank|must not be null|must be greater than 0)$/);
    return match ? `${fields[match[1]] ?? match[1]} ${constraints[match[2]]}` : null;
  });
  if (validation.length && validation.every(Boolean)) return validation.join(", ");

  if (error?.status) return `Request failed (${error.status})`;
  if (error instanceof TypeError) return "Could not connect to the server";
  return message || "Request failed";
}

function staySnapshot(snapshot) {
  const match = snapshot.match(/^Oda ([^,]+), müşteri (.*), telefon (.*), durum (ACTIVE|CHECKED_OUT)$/);
  if (!match) return snapshot;
  const status = match[4] === "ACTIVE" ? "active" : "checked out";
  return `Room ${match[1]}, guest ${match[2]}, phone ${match[3]}, status ${status}`;
}

function chargeSnapshot(snapshot) {
  const match = snapshot.match(/^Oda ([^,]+), (.*), tutar ([0-9.,]+) (TL|TRY|EUR|USD)(?:, açıklama (.*))?$/);
  if (!match) return snapshot;
  const service = { Havuz: "Pool", Restoran: "Restaurant", Çamaşır: "Laundry", Otopark: "Parking" }[match[2]] ?? match[2];
  return `Room ${match[1]}, ${service}, amount ${match[3]} ${match[4] === "TL" ? "TRY" : match[4]}`
    + (match[5] ? `, description ${match[5]}` : "");
}

export function localizeAuditMessage(log, language) {
  const message = log.message ?? "";
  if (language !== "en") return message;
  const updatedStay = message.match(/^Yetkili (\S+) konaklamayı değiştirdi: (.*) -> (.*)$/);
  if (updatedStay) return `Operator ${updatedStay[1]} updated the stay: ${staySnapshot(updatedStay[2])} -> ${staySnapshot(updatedStay[3])}`;
  const updatedCharge = message.match(/^Yetkili (\S+) harcamayı değiştirdi: (.*) -> (.*)$/);
  if (updatedCharge) return `Operator ${updatedCharge[1]} updated the charge: ${chargeSnapshot(updatedCharge[2])} -> ${chargeSnapshot(updatedCharge[3])}`;
  const deletedStay = message.match(/^Yetkili (\S+) konaklamayı sildi: (.*)$/);
  if (deletedStay) return `Operator ${deletedStay[1]} deleted the stay: ${staySnapshot(deletedStay[2])}`;
  const deletedCharge = message.match(/^Yetkili (\S+) harcamayı sildi: (.*)$/);
  if (deletedCharge) return `Operator ${deletedCharge[1]} deleted the charge: ${chargeSnapshot(deletedCharge[2])}`;
  return message;
}
