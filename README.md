# Hotel Billing System

Hotel Billing System tracks charges made with a guest's room card during a stay and generates an invoice at checkout. The interface supports Turkish and English; use the language selector in the top bar to switch between them.

## Project structure

```text
hotel-billing-system/
  backend/    Java Spring Boot REST API
  frontend/   React + Vite interface
  database/   PostgreSQL schema and seed data
```

## How it works

At check-in, the system creates a customer and an active stay, marks the room occupied, and assigns a new card number. A card charge is recorded against that stay, not against the room. At checkout, the room charge and service charges are combined into an invoice and payment record. The stay is closed, the room is marked for cleaning, and the card is deactivated.

## Run the application

Start PostgreSQL:

```bash
docker compose up -d db
```

For development, start the backend and frontend separately:

```bash
cd backend
mvn spring-boot:run
```

```bash
cd frontend
npm install
npm run dev
```

The development UI is at `http://localhost:5173`; the API is at `http://localhost:8080/api`. To work in Eclipse, import `backend` as an existing Maven project. See `backend/README-ECLIPSE.md` for detailed instructions.

For normal use, Maven builds the frontend and bundles it with Spring Boot:

```bash
cd backend
mvn clean package
```

Then run `HotelBillingApplication.java` in Eclipse using **Run As > Java Application** and open `http://localhost:8080`. A separate Vite server is not needed.
After changing React code, run `mvn clean package` again and restart the Java application; Eclipse does not rebuild React files on its own. PostgreSQL must be running before Spring Boot starts.

## Typical workflow

1. Check in a guest by entering their name and selecting a room. The system assigns a card automatically. For room 304, successive stays receive `CARD-304-1`, `CARD-304-2`, and so on.
2. In **Card Charge**, choose an active card and record a service charge, such as a spa, pool, or restaurant purchase.
3. Select an active stay, review its checkout summary, and create the invoice. After checkout, another stay is not selected automatically.
4. Use **Past Stays** to review checked-out stays and their itemized charges. **Active Stays** returns to the main screen.
5. Edit or delete stay details and individual charges where needed. The application asks for an operator number and password before protected actions.
6. Use **Deleted Records** and **Edits** in the history view to inspect the audit trail, including the time and operator responsible.

## Operator accounts / Yetkili hesapları

**Türkçe:** Uygulama ilk kez boş bir PostgreSQL `operators` tablosuyla açıldığında **demo yönetici** oluşturur: yetkili no `0000`, şifre `0000`. Bunlar yalnızca yerel deneme içindir; gerçek kullanımda güvenli değildir. Yeni yetkili eklemek için Spring Boot çalışırken aşağıdaki isteği gönder. `5678` yerine yeni yetkili numarasını, `yeniSifre123` yerine en az 4 karakterlik şifreyi yaz. `adminNo` ve `adminPassword` mevcut yöneticiye aittir. İstek başarılıysa HTTP `201` döner. PostgreSQL tablosuna doğrudan INSERT yazman gerekmez.

**English:** On first startup with an empty PostgreSQL `operators` table, the app creates a **demo administrator**: operator number `0000`, password `0000`. These credentials are for local testing only and are unsafe for real use. With Spring Boot running, send the request below to add an operator. Replace `5678` with the new operator number and `yeniSifre123` with a password of at least 4 characters. `adminNo` and `adminPassword` belong to the existing administrator. A successful request returns HTTP `201`. No direct INSERT into PostgreSQL is required.

```bash
curl -i -X POST http://localhost:8080/api/operators \
  -H 'Content-Type: application/json' \
  -d '{"adminNo":"0000","adminPassword":"0000","operatorNo":"5678","password":"yeniSifre123"}'
```

**Türkçe:** Kaydı PostgreSQL'deki `hotel_billing.public.operators` tablosunda aşağıdaki sorguyla kontrol edebilirsin. Şifre düz metin değil, BCrypt özeti olarak saklanır; sorgu şifre özetini göstermez. Yeni numara ve şifreyi check-in, harcama, checkout ve düzenleme/silme alanlarında kullan. Aynı `operatorNo` ikinci kez eklenemez. Komuttaki şifreler terminal geçmişinde kalabilir; gerçek şifrelerle bu örneği doğrudan kullanma.

**English:** Run the query below against PostgreSQL database `hotel_billing` to check the record. Passwords are stored as BCrypt hashes, not plaintext; the query does not display password hashes. Use the new credentials for check-in, charges, checkout, and edit/delete actions. Duplicate operator numbers are rejected. Command-line passwords may remain in shell history; do not use this literal example with real secrets.

```sql
SELECT operator_no, active, admin FROM public.operators ORDER BY operator_no;
```

For non-demo deployment, set `OPERATOR_BOOTSTRAP_NO` and `OPERATOR_BOOTSTRAP_PASSWORD` before the first start on a fresh database, do not keep the demo account active, and use HTTPS. Bootstrap settings take effect only while the table is empty. The `active` database field can disable an account; existing audit logs retain its operator number.

Choose EUR, TRY, or USD at check-in. Room list prices are stored in EUR. TRY and USD prices are calculated with the latest available ECB EUR-based reference rate through Frankfurter. The converted nightly rate is fixed when the stay is created; checkout never fetches a new rate. Charges entered for the stay use its currency: entering `500` for a USD stay records `500 USD` without converting the charge. Existing stays keep their original nightly rates and currencies. If TRY or USD reference rates cannot be retrieved, check-in in that currency is unavailable; EUR check-in still works.

For an existing database, the first start of this version converts current TRY room list prices to EUR once, using the latest available ECB EUR/TRY reference rate, and records `room_price_currency = EUR` in `pricing_settings`. This does not alter stays, invoices, or payments. Later starts do not convert again. `database/init.sql` contains EUR prices for a fresh database; do not rerun it to migrate an existing database.
Because the migration needs an exchange rate, the first start on an existing database requires internet access. Back up the database before upgrading. Room prices converted to two decimal places can differ slightly from their former TRY amounts when displayed after conversion.

**Türkçe:** Oda liste fiyatları veritabanında EUR olarak tutulur. Check-in'de TRY veya USD seçilirse güncel ECB kuru ile çevrilip konaklamaya kaydedilir; checkout sırasında tekrar kur alınmaz. Mevcut konaklamaların fiyatı ve para birimi değişmez. İlk açılışta mevcut TRY oda fiyatları bir kez EUR'ya çevrilir; sonraki açılışlarda tekrar çevrilmez.

## Data model

Charges belong to a stay through `charges.stay_id`, rather than to a physical room. This prevents a new guest from inheriting the previous guest's balance. The `audit_logs` table records edits and deletions. Monetary values use `BigDecimal` in Java and `NUMERIC(10,2)` in PostgreSQL.

The checkout calculation adds an extra night when checkout occurs at or after 16:00. For example, a check-in on June 29 at 12:00 and a checkout on June 30 at 16:00 count as two nights. The current tax rate is `0`; it can be changed through `TAX_RATE` in `HotelBillingService`.

When a stay changes rooms, the new nightly price uses the stay's existing conversion ratio rather than a new market rate. Corrections after checkout update the invoice but never rewrite the recorded payment; the past-stay details show the paid amount and the remaining difference (negative means an overpayment). Reconcile any difference with a separate payment or refund process.

## API endpoints

```text
GET    /api/rooms
POST   /api/operators/verify
POST   /api/operators
GET    /api/exchange-rates/{currency}
POST   /api/rooms/{roomId}/available
POST   /api/check-in
GET    /api/stays/active
GET    /api/stays/previous
GET    /api/stays/{stayId}/summary
GET    /api/audit-logs?actionType=DELETE
GET    /api/audit-logs?actionType=UPDATE
PATCH  /api/stays/{stayId}
DELETE /api/stays/{stayId}
POST   /api/card-swipes/charge
PATCH  /api/charges/{chargeId}
DELETE /api/charges/{chargeId}
POST   /api/stays/{stayId}/checkout
```
