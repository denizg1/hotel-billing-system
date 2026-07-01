# Nereden Başlayacağım?

Bu proje tek klasörde toplandı:

```text
hotel-billing-system/
  backend/          Java Spring Boot API
  database/         PostgreSQL tablo scriptleri
  frontend/         React UI
  docker-compose.yml
  README.md
```

## Eclipse'te Java'yı Açmak

Eclipse'te sadece şu klasörü import et:

```text
hotel-billing-system/backend
```

Menü:

```text
File > Import... > Maven > Existing Maven Projects
```

Sonra `backend` klasörünü seç. Eclipse `pom.xml` dosyasını görünce projeyi açar.

Çalıştırılacak Java dosyası:

```text
backend/src/main/java/com/example/hotelbilling/HotelBillingApplication.java
```

Sağ tık:

```text
Run As > Java Application
```

## Database

Database scripti burada:

```text
database/init.sql
```

Docker kullanıyorsan proje ana klasöründe:

```bash
docker compose up -d db
```

## React UI

UI kodu burada:

```text
frontend/
```

Çalıştırmak için:

```bash
cd frontend
npm install
npm run dev
```

## Kısaca

- Java için Eclipse'te `backend` klasörünü aç.
- Database için `database/init.sql` kullan.
- UI için `frontend` klasörünü aç.
- Check-in sırasında kart numarası elle girilmez; sistem `CARD-304-1`, `CARD-304-2` gibi otomatik atar.
- Checkout özeti otomatik açılmaz; aktif konaklama listesinden müşteri seçilince görünür.
- Checkout sonrası sistem sonraki müşteriyi otomatik seçmez.
- Gece hesabında checkout günü saat `16:00` ve sonrası ekstra 1 gece sayılır.
- Kart okutma bölümünde kart numarası yazmak yerine aktif kart açılır menüsünden seçim yapılır.
- Geçmiş konaklamalar sağ üstteki butonla ayrı ekran olarak açılır; `Aktif Konaklamalar` butonuyla ana ekrana dönülür.
- Geçmiş konaklama satırındaki detay ikonuyla checkout edilmiş harcamalar görülebilir.
- Konaklamalarda müşteri, telefon ve oda bilgisi düzenlenebilir; yanlış girilen hizmet harcamaları checkout özetinden veya geçmiş detaydan düzenlenebilir/silinebilir.
- Düzenleme ve silme için yetkilendirme modalı açılır; demo yetkili no `0000`, demo şifre `0000`.
- Check-in, kart okutma ve checkout için de yetkili no/şifre istenir.
- Geçmiş ekranındaki `Silinenler` ve `Düzeltmeler` butonları işlem loglarını gösterir.
- Hepsi tek ana klasörde: `hotel-billing-system`.
