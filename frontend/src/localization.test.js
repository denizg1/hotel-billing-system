import assert from "node:assert/strict";
import test from "node:test";
import { localizeAuditMessage, localizeError } from "./localization.js";

test("translates existing stay edit logs without changing guest data", () => {
  const log = {
    message: "Yetkili 0000 konaklamayı değiştirdi: Oda 202, müşteri Deniz Gürsoy, telefon 123, durum CHECKED_OUT -> Oda 203, müşteri Deniz Gürsoy, telefon 123, durum CHECKED_OUT"
  };
  assert.equal(localizeAuditMessage(log, "en"),
    "Operator 0000 updated the stay: Room 202, guest Deniz Gürsoy, phone 123, status checked out -> Room 203, guest Deniz Gürsoy, phone 123, status checked out");
  assert.equal(localizeAuditMessage(log, "tr"), log.message);
});

test("translates charge edits and deletions, preserving free-text descriptions", () => {
  const edited = { message: "Yetkili 0000 harcamayı değiştirdi: Oda 103, Spa, tutar 1000.00 TL -> Oda 103, Spa, tutar 950.00 TL" };
  const deleted = { message: "Yetkili 0000 harcamayı sildi: Oda 103, Havuz, tutar 50.00 EUR, açıklama Akşam paketi" };
  assert.equal(localizeAuditMessage(edited, "en"),
    "Operator 0000 updated the charge: Room 103, Spa, amount 1000.00 TRY -> Room 103, Spa, amount 950.00 TRY");
  assert.equal(localizeAuditMessage(deleted, "en"),
    "Operator 0000 deleted the charge: Room 103, Pool, amount 50.00 EUR, description Akşam paketi");
});

test("translates backend and validation errors in English mode", () => {
  assert.equal(localizeError({ message: "Yetkili no veya şifre hatalı", status: 401 }, "en"),
    "Invalid operator number or password");
  assert.equal(localizeError({ message: "customerName must not be blank, amount must be greater than 0", status: 400 }, "en"),
    "Guest name is required, Amount must be greater than zero");
  assert.equal(localizeError({ message: "Döviz kuru alınamadı", status: 503 }, "en"), "Exchange rate unavailable");
  assert.equal(localizeError({ message: "Yeni oda şu anda müsait değil", status: 400 }, "tr"), "Yeni oda şu anda müsait değil");
});
