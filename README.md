# Hotel Billing System

Bu proje otel müşterisinin check-in sonrası oda kartıyla yaptığı harcamaları aktif konaklama hesabına ekler ve checkout sırasında faturaya dönüştürür.

## Klasörler

```text
hotel-billing-system/
  backend/    Java Spring Boot REST API
  frontend/   React + Vite UI
  database/   PostgreSQL schema ve seed data
```

## Ana Mantık

```text
Check-in
  -> customer oluşturulur
  -> room OCCUPIED olur
  -> stay ACTIVE olur
  -> card_number otomatik üretilir ve aktif stay'e bağlanır

Kart okutma
  -> card_number bulunur
  -> aktif stay alınır
  -> charges tablosuna harcama eklenir

Checkout
  -> oda ücreti + charges toplanır
  -> invoice ve payment oluşur
  -> stay CHECKED_OUT olur
  -> room CLEANING olur
  -> kart pasifleştirilir
```

## Çalıştırma

PostgreSQL:

```bash
docker compose up -d db
```

Backend:

```bash
cd backend
mvn spring-boot:run
```

Eclipse ile açmak için `backend` klasörünü `Maven > Existing Maven Projects` olarak import et. Detaylı adımlar için:

```text
backend/README-ECLIPSE.md
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

UI adresi:

```text
http://localhost:5173
```

Bu geliştirme modudur. Normal kullanımda ayrıca frontend başlatmak gerekmez. Maven paketleme sırasında frontend otomatik build edilir ve Spring Boot içine eklenir:

```bash
cd backend
mvn clean package
```

Ardından Eclipse'te `HotelBillingApplication.java` dosyasını `Run As > Java Application` ile çalıştırıp aşağıdaki adresi aç:

```text
http://localhost:8080
```

API adresi:

```text
http://localhost:8080/api
```

## Örnek Akış

1. UI'da müşteri adı ve oda seçimiyle check-in yap.
2. Sistem kart numarasını otomatik verir. Örneğin 304 için ilk müşteri `CARD-304-1`, sonraki müşteri `CARD-304-2`.
3. Kart okutma bölümünde aktif kart açılır menüsünden kart seçip Spa, Havuz, Restoran gibi harcama ekle.
4. Aktif konaklamayı seçip checkout özeti üzerinden faturayı oluştur.
5. Checkout sonrası sistem otomatik sonraki müşteriyi seçmez; yeni checkout için aktif konaklama listesinden tekrar tıklamak gerekir.
6. Sağ üstteki `Geçmiş Konaklamalar` butonuyla ana ekranı gizleyip geçmiş ekranına geç.
7. `Aktif Konaklamalar` butonuyla ana ekrana geri dön.
8. Geçmiş satırındaki detay ikonuyla checkout edilmiş harcamaları gör.
9. Aktif konaklama, checkout özeti ve geçmiş konaklama satırlarından müşteri, telefon ve oda bilgisini düzenle veya kaydı sil.
10. Checkout özetindeki ve geçmiş detaydaki hizmet harcamalarını tek tek düzenle veya yanlış girildiyse sil.
11. Düzenleme ve silme işlemlerinde yetkilendirme modalı açılır; demo yetkili no `0000`, demo şifre `0000`.
12. Check-in, kart okutma ve checkout formlarında da yetkili no/şifre istenir.
13. Geçmiş ekranındaki `Silinenler` ve `Düzeltmeler` butonları hangi saatte, hangi yetkilinin, neyi sildiğini/değiştirdiğini gösterir.

## Önemli Tasarım Kararı

Borç `rooms` tablosunda tutulmaz. Oda sadece fiziksel odadır. Harcamalar `charges.stay_id` ile aktif konaklamaya bağlanır. Böylece aynı oda sonraki müşteriye verildiğinde önceki müşterinin hesabı karışmaz.

## Endpointler

```text
GET  /api/rooms
POST /api/rooms/{roomId}/available
POST /api/check-in
GET  /api/stays/active
GET  /api/stays/previous
GET  /api/stays/{stayId}/summary
GET  /api/audit-logs?actionType=DELETE
GET  /api/audit-logs?actionType=UPDATE
PATCH /api/stays/{stayId}
DELETE /api/stays/{stayId}
POST /api/card-swipes/charge
PATCH /api/charges/{chargeId}
DELETE /api/charges/{chargeId}
POST /api/stays/{stayId}/checkout
```

## Notlar

- Para alanları backend tarafında `BigDecimal`, database tarafında `NUMERIC(10,2)` olarak tutulur.
- Oda kartı check-in sırasında otomatik atanır. Format `CARD-{odaNo}-{sıraNo}` şeklindedir.
- Gece hesabında checkout günü saat `16:00` ve sonrası ekstra 1 gece sayılır. Örneğin 29 Haziran 12:00 check-in, 30 Haziran 16:00 checkout = 2 gece.
- Demo yetkilendirme backend ve frontend tarafında kontrol edilir. Yetkili no `0000`, şifre `0000` olarak ayarlanmıştır.
- `audit_logs` tablosu düzenleme ve silme kayıtlarını saklar. Uygulama `ddl-auto: update` ile yeni tablo/kolonları otomatik ekler.
- Vergi oranı backend içinde şu an `0` olarak ayarlı. İstersen `HotelBillingService` içindeki `TAX_RATE` değeri değiştirilebilir.
