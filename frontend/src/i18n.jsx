import { createContext, useContext, useEffect, useState } from "react";
import { localizeAuditMessage, localizeError } from "./localization.js";

const English = {
  "Konaklama bazlı kart okutma ve checkout yönetimi": "Stay-based card charges and checkout management",
  "Geçmiş Konaklamalar": "Past Stays", "Aktif Konaklamalar": "Active Stays",
  "Yükleniyor": "Loading", "Bazı veriler yüklenemedi": "Some data could not be loaded",
  "aktif konaklama": "active stays", "geçmiş konaklama": "past stays",
  "Konaklama güncellendi": "Stay updated", "Konaklama silindi": "Stay deleted",
  "Harcama güncellendi": "Charge updated", "Harcama silindi": "Charge deleted",
  "Düzenlemek istiyor musunuz?": "Do you want to edit this record?",
  "Silmek istiyor musunuz?": "Do you want to delete this record?",
  "Silinenler": "Deleted Records", "Düzeltmeler": "Edits",
  "Aktif konaklama yok": "No active stays", "Oda bulunamadı": "No matching room",
  "Oda no ile ara": "Search by room number", "Oda numarası ile ara": "Search by room number",
  "Yenile": "Refresh", "Oda": "Room", "Bilgi": "Info", "Düzenle": "Edit", "Sil": "Delete",
  "Kapat": "Close", "Loglar yükleniyor": "Loading audit logs", "Kayıt yok": "No records",
  "Yetkili": "Operator", "Yetkilendirme": "Authorization",
  "Yetkili no veya şifre hatalı": "Invalid operator number or password",
  "Yetkili No": "Operator Number",
  "Yetkili no: 0000": "Operator number: 0000",
  "Şifre": "Password",
  "Şifre: 0000": "Password: 0000",
  "Vazgeç": "Cancel", "Yetki Ver": "Authorize", "Kaydet": "Save",
  "Harcama Düzenle": "Edit Charge", "Hizmet": "Service", "Tutar": "Amount",
  "Açıklama": "Description", "Havuz": "Pool", "Restoran": "Restaurant",
  "Çamaşır": "Laundry", "Otopark": "Parking", "Kart Okutma": "Card Charge",
  "Aktif Kart": "Active Card", "Kart seç": "Select a card",
  "Harcama eklemek için aktif kart seç": "Select an active card to add a charge",
  "Masaj paketi, akşam yemeği...": "Massage package, dinner...",
  "Ekleniyor": "Adding", "Harcama Ekle": "Add Charge",
  "Müşteri": "Guest", "Telefon": "Phone", "Oda seç": "Select a room",
  "gece": "night", "Kaydediliyor": "Saving", "UI yüklenemedi": "The interface could not load",
  "Geçmiş Detay": "Past Stay Details", "Checkout edilmiş konaklama ve harcama kalemleri": "Checked-out stay and itemized charges",
  "Konaklamayı düzenle": "Edit stay", "Konaklamayı sil": "Delete stay",
  "Kart": "Card", "Gece": "Nights", "Kalem": "Item", "Oda ücreti": "Room charge",
  "Harcama düzenle": "Edit charge", "Harcama sil": "Delete charge",
  "Hizmetler": "Services", "Vergi": "Tax", "Toplam": "Total",
  "Ödenen": "Paid", "Bakiye farkı": "Balance difference",
  "Checkout edilmiş konaklama yok": "No checked-out stays", "Detay": "Details",
  "Oda Durumu": "Room Status", "Müsait": "Available", "Dolu": "Occupied",
  "Temizlikte": "Cleaning", "Müsait yap": "Mark available",
  "Konaklama Düzenle": "Edit Stay", "Check-in Bilgisi": "Check-in Details",
  "Checkout Özeti": "Checkout Summary", "Checkout için aktif bir konaklama seç": "Select an active stay to check out",
  "Ödeme tipi": "Payment Method", "Nakit": "Cash", "Havale": "Bank transfer",
  "İşleniyor": "Processing",
  "Para birimi": "Currency", "Gecelik ücret": "Nightly rate",
  "Kur yükleniyor": "Loading exchange rate", "Kur alınamadı": "Exchange rate unavailable",
  "Backend'i yeniden başlatın": "Restart the backend"
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem("hotel-billing-language") === "en" ? "en" : "tr");
  useEffect(() => {
    localStorage.setItem("hotel-billing-language", language);
    document.documentElement.lang = language;
  }, [language]);
  const t = (key) => language === "en" ? (English[key] ?? key) : key;
  const money = (value, currency = "TRY") => new Intl.NumberFormat(language === "en" ? "en-US" : "tr-TR", { style: "currency", currency: currency || "TRY" }).format(Number(value ?? 0));
  const date = (value) => value ? new Intl.DateTimeFormat(language === "en" ? "en-GB" : "tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(value)) : "-";
  const errorMessage = (error) => localizeError(error, language);
  const auditMessage = (log) => localizeAuditMessage(log, language);
  return <LanguageContext.Provider value={{ language, setLanguage, t, money, date, errorMessage, auditMessage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
