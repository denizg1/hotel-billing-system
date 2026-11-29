# Eclipse ile Açma

Bu klasör Eclipse'te açılabilir Maven + Spring Boot Java projesi olarak hazırlandı.

## Gerekenler

- Eclipse IDE for Enterprise Java and Web Developers
- JDK 17
- Maven desteği, yani Eclipse içindeki m2e plugin'i
- PostgreSQL ya da proje kökündeki `docker-compose.yml`

## Import

1. Eclipse'i aç.
2. `File > Import...` menüsüne gir.
3. `Maven > Existing Maven Projects` seç.
4. Root Directory olarak şu klasörü seç:

```text
hotel-billing-system/backend
```

5. `pom.xml` seçili gelirse `Finish` de.
6. Eclipse dependency'leri indirdikten sonra proje `hotel-billing-backend` adıyla görünür.

Alternatif olarak `File > Open Projects from File System...` ile direkt `backend` klasörünü seçebilirsin.

## Çalıştırma

Main class:

```text
com.example.hotelbilling.HotelBillingApplication
```

Eclipse içinde:

```text
src/main/java
  com.example.hotelbilling
    HotelBillingApplication.java
```

Dosyaya sağ tıkla:

```text
Run As > Java Application
```

Spring Tools kullanıyorsan:

```text
Run As > Spring Boot App
```

## Database Ayarı

Database bağlantısı burada:

```text
src/main/resources/application.yml
```

Varsayılan ayarlar:

```yaml
DB_URL=jdbc:postgresql://localhost:5432/hotel_billing
DB_USERNAME=hotel
DB_PASSWORD=hotel
```

Proje kökünde PostgreSQL başlatmak için:

```bash
docker compose up -d db
```

## Önemli Paketler

```text
entity       Database tabloları
repository   JPA database erişimi
service      İş kuralları
controller   REST endpointler
dto          API request/response modelleri
  config       CORS ve oda başlangıç verileri
```

## Ana İş Mantığı

Kart okutma akışı:

```text
yetkili no/şifre -> check-in -> otomatik cardNumber -> aktif RoomCard
yetkili no/şifre -> cardNumber -> aktif RoomCard -> aktif Stay -> Charge kaydı
```

Checkout akışı:

```text
yetkili no/şifre -> Stay summary -> Invoice -> Payment -> Stay CHECKED_OUT -> Room CLEANING -> Card pasif -> geçmiş konaklama
```

Düzenleme ve silme:

```text
PATCH /api/stays/{stayId}     -> müşteri, telefon ve oda bilgisini günceller
DELETE /api/stays/{stayId}    -> konaklama ve bağlı harcama/fatura kayıtlarını siler
PATCH /api/charges/{chargeId} -> hizmet adı, açıklama ve tutarı günceller
DELETE /api/charges/{chargeId}-> yanlış girilen hizmet harcamasını siler
GET /api/audit-logs?actionType=UPDATE -> düzeltme loglarını getirir
GET /api/audit-logs?actionType=DELETE -> silme loglarını getirir
```

## Frontend ile tek uygulama olarak çalıştırma

Maven package işlemi React uygulamasını otomatik olarak build eder ve `src/main/resources/static` klasörüne yerleştirir.

1. Eclipse'te projeye sağ tıkla.
2. `Run As > Maven build...` seç.
3. Goals alanına `clean package` yazıp `Run` düğmesine bas.
4. İşlem tamamlanınca `HotelBillingApplication.java` dosyasını aç.
5. `Run As > Java Application` seç.
6. Tarayıcıdan `http://localhost:8080` adresini aç.

Frontend için ayrıca `npm run dev` çalıştırmak gerekmez. React kodu değiştiğinde `clean package` işlemini yeniden çalıştırıp Java uygulamasını yeniden başlat; Eclipse tek başına React dosyalarını derlemez.

Oda fiyatları PostgreSQL'de EUR olarak saklanır. Check-in sırasında TRY veya USD seçilirse güncel kurla çevrilir ve gecelik ücret konaklamaya kaydedilir. Checkout sırasında tekrar kur alınmaz. İlk geçişte mevcut TRY oda fiyatları bir kez EUR'ya çevrilir; eski konaklama kayıtları değişmez. Mevcut veritabanına `database/init.sql` dosyasını yeniden uygulama.

Demo yetki bilgisi:

```text
Yetkili no: 0000
Şifre: 0000
```
