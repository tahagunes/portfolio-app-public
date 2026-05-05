General Design Document: Vibe-Portfolio App

1. Project Vision
   Kullanıcıların farklı sınıflardaki (Kripto, Hisse, Fon, Döviz, Emtia) varlıklarını tek bir yerden, karmaşadan uzak ve "hızlı" bir şekilde takip edebileceği, yerel depolama odaklı bir portföy yönetim aracı.
2. Technical Stack
   Katman Seçilen Teknoloji Neden?
   Framework Expo (React Native) Hızlı prototipleme ve kolay deployment.
   Navigation Expo Router (File-based) Modern ve güvenli yönlendirme.
   Storage AsyncStorage Hafif, yerel ve JSON tabanlı saklama.
   Data Fetching TanStack Query (v5) Background fetching ve caching yönetimi.
   Styling NativeWind (Tailwind CSS) Hızlı UI geliştirme ve temiz kod.

3. Data Architecture (Schema)
   TypeScript
   interface Asset {
   id: string; // Benzersiz ID (uuid)
   type: 'crypto' | 'stock' | 'fund' | 'currency' | 'commodity';
   symbol: string; // Örn: BTC, THYAO, USD
   name: string; // Örn: Bitcoin, Türk Hava Yolları
   amount: number; // Kullanıcının sahip olduğu adet
   costBasis?: number; // ← ekle: alış maliyeti (ortalama alış fiyatı × amount)
   updatedAt: string; // Son güncelleme zamanı
   lastPrice: number; // AsyncStorage'da saklanan son fiyat
   currentPrice?: number; // API'den gelen anlık fiyat
   }
4. Application Flow & Pages
   Page 1: Dashboard (Home)
   • Fonksiyon: Toplam portföy değerini ve varlık listesini fiyatlarıyla gösterir.
   • Vibe: Uygulama açıldığında AsyncStorage'daki veriyi anında basar. Arka planda API istekleri başlar, fiyatlar güncellendikçe liste sessizce (re-render) yenilenir.
   • UI Elements: Toplam Değer Kartı, Varlık Kartları (Fiyat/Değişim/Adet), Ekle Butonu (FAB).
   Page 2: Asset Selection (Search)
   • Fonksiyon: Kategori seçimi (Tab yapısı) ve o kategoriye ait varlıkların listelenmesi.
   • Vibe: Kullanıcı "Kripto"yu seçtiğinde apiden en popüler 20 coin'i listeler. Arama yaparak diğer coinlere ulaşabilir.
   • UI Elements: Category Tabs, Search Bar, List Item.
   Page 3: Amount Entry (Modal)
   • Fonksiyon: Seçilen varlığın miktarını girme.
   • Logic: "Kaydet"e basıldığında mevcut listeye ekleme yapar ve AsyncStorage'ı günceller.
   UX & Design
   • Pull-to-refresh: Manuel yenileme özelliği mutlaka olmalı
   • Swipe actions: Varlık silme/düzenleme için swipe gesture ekleyin
   • Haptic feedback: Önemli aksiyonlarda titreşim geri bildirimi
   • Empty states: Boş portföy durumu için güzel bir onboarding

5. API Strategy

## Base URL

```
Production: https://portfolio-server-a4j5.vercel.app/api
Local: http://localhost:3000/api
```

---

## Standart Response Yapısı

Tüm endpoint'ler aynı response formatını kullanır:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data: T[] | null;
  count: number;
  error: string | null;
  errorCode: string; // "00" = başarılı, "01"-"99" = hata
  message: string | null;
  timestamp: string; // ISO 8601
}

interface AssetData {
  symbol: string;
  name: string;
  price: number | null; // Arama sonuçlarında null
  source: string;
  type: "crypto" | "stock" | "fund" | "currency" | "commodity";
}
```

---

## Error Codes

| Code | Açıklama                        |
| ---- | ------------------------------- |
| `00` | Başarılı                        |
| `01` | Method not allowed (sadece GET) |
| `02` | Zorunlu parametre eksik         |
| `03` | Geçersiz karakter               |
| `04` | Geçersiz API yanıtı             |
| `05` | Rate limit aşıldı               |
| `10` | Sembol bulunamadı               |
| `11` | Fiyat bulunamadı                |
| `12` | Kod bulunamadı                  |
| `13` | Para birimi bulunamadı          |
| `14` | Fon bulunamadı                  |
| `20` | Veri çekilemedi                 |
| `21` | Arama hatası                    |

---

## Endpoints

### 1. Kripto Para

#### Fiyat Getir

```http
GET /api/crypto
GET /api/crypto?symbol=BTCUSDT
GET /api/crypto?symbol=BTC     # otomatik BTCUSDT'ye normalize edilir
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "BTCUSDT",
      "name": "Bitcoin",
      "price": 64250.15,
      "source": "CoinGecko",
      "type": "crypto"
    }
  ],
  "count": 1,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

#### Arama

```http
GET /api/search/crypto?q=bitcoin
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "BTCUSDT",
      "name": "Bitcoin",
      "price": null,
      "source": "CoinGecko",
      "type": "crypto"
    }
  ],
  "count": 10,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

---

### 2. Hisse Senedi

#### Fiyat Getir

```http
GET /api/stock
GET /api/stock?symbol=THYAO.IS
GET /api/stock?symbol=AAPL
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "THYAO.IS",
      "name": "Türk Hava Yolları",
      "price": 285.5,
      "source": "Yahoo Finance",
      "type": "stock"
    }
  ],
  "count": 1,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

#### Arama

```http
GET /api/search/stock?q=turk
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "THYAO.IS",
      "name": "Türk Hava Yolları",
      "price": null,
      "source": "Yahoo Finance",
      "type": "stock"
    }
  ],
  "count": 20,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

---

### 3. Yatırım Fonu

#### Fiyat Getir

```http
GET /api/fund
GET /api/fund?code=IJZ
GET /api/fund?symbol=IJZ  # code yerine symbol da kullanılabilir
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "IJZ",
      "name": "İş Portföy Serbest Fon",
      "price": 15.234567,
      "source": "TEFAS",
      "type": "fund"
    }
  ],
  "count": 1,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

#### Arama

```http
GET /api/search/fund?q=portfoy
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "IJZ",
      "name": "İş Portföy Serbest Fon",
      "price": null,
      "source": "TEFAS",
      "type": "fund"
    }
  ],
  "count": 5,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

---

### 4. Döviz Kuru

#### Fiyat Getir

```http
GET /api/currency
GET /api/currency?from=USD
GET /api/currency?from=EUR&to=TRY
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "USDTRY",
      "name": "USD",
      "price": 32.45,
      "source": "Frankfurter",
      "type": "currency"
    }
  ],
  "count": 1,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

#### Arama

```http
GET /api/search/currency?q=dolar
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "USD",
      "name": "Amerikan Doları",
      "price": null,
      "source": "Frankfurter",
      "type": "currency"
    }
  ],
  "count": 1,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

---

### 5. Altın & Gümüş

#### Fiyat Getir

```http
GET /api/gold
GET /api/gold?code=GA
GET /api/gold?code=SG
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "GA",
      "name": "Altın Gram",
      "price": 2865.75,
      "source": "Altın Kaynak",
      "type": "commodity"
    }
  ],
  "count": 1,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

#### Arama

```http
GET /api/search/gold?q=gram
GET /api/search/gold?q=altın  # Turkish karakterler otomatik normalize edilir
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "GA",
      "name": "Altın Gram",
      "price": null,
      "source": "Altın Kaynak",
      "type": "commodity"
    }
  ],
  "count": 10,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

---

### 6. Batch Fiyat Güncelleme

Tek istekte birden fazla varlığın fiyatını getirir. Portföy açılışında tüm varlıkları tek seferde güncellemek için idealdir.

#### Kullanım

```http
GET /api/batch?assets=TYPE:SYMBOL,TYPE:SYMBOL,...
```

**Örnek:**

```http
GET /api/batch?assets=crypto:BTC,crypto:ETH,stock:THYAO.IS,fund:IJZ,currency:USD,commodity:GA
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "symbol": "BTCUSDT",
      "name": "Bitcoin",
      "price": 64250.15,
      "source": "CoinGecko",
      "type": "crypto"
    },
    {
      "symbol": "ETHUSDT",
      "name": "Ethereum",
      "price": 3150.0,
      "source": "CoinGecko",
      "type": "crypto"
    },
    {
      "symbol": "THYAO.IS",
      "name": "Türk Hava Yolları",
      "price": 285.5,
      "source": "Yahoo Finance",
      "type": "stock"
    },
    {
      "symbol": "IJZ",
      "name": "İş Portföy Serbest Fon",
      "price": 15.234567,
      "source": "TEFAS",
      "type": "fund"
    },
    {
      "symbol": "USDTRY",
      "name": "USD",
      "price": 32.45,
      "source": "Frankfurter",
      "type": "currency"
    },
    {
      "symbol": "GA",
      "name": "Altın Gram",
      "price": 2865.75,
      "source": "Altın Kaynak",
      "type": "commodity"
    }
  ],
  "count": 6,
  "error": null,
  "errorCode": "00",
  "message": null,
  "timestamp": "2026-01-25T10:30:00Z"
}
```

**Desteklenen Tipler:**

- `crypto`: Kripto para (BTC, ETH, BTCUSDT vb.)
- `stock`: Hisse senedi (THYAO.IS, AAPL vb.)
- `fund`: Yatırım fonu (IJZ, GAE vb.)
- `currency`: Döviz (USD, EUR vb.)
- `commodity`: Altın/Gümüş (GA, SG vb.)

> ⚡ **Performans İpucu:** Dashboard açılışında tek `batch` isteği, 10 ayrı istek yerine çok daha hızlıdır.

---

## Hata Response Örneği

```http
GET /api/crypto?symbol=INVALIDXYZ
```

**Response (404):**

```json
{
  "success": false,
  "data": null,
  "count": 0,
  "error": "Kripto bulunamadı: INVALIDXYZ",
  "errorCode": "10",
  "message": "Kripto bulunamadı: INVALIDXYZ",
  "timestamp": "2026-01-25T10:30:00Z"
}
```

---

## Rate Limiting

- **Limit:** 30 istek / 60 saniye (IP bazlı)
- **Headers:**
  - `X-RateLimit-Limit`: Toplam limit
  - `X-RateLimit-Remaining`: Kalan istek
  - `X-RateLimit-Reset`: Reset zamanı (Unix timestamp)

6. Implementation Rules for Copilot

## API İstemci Katmanı (API Client Abstraction)

Tüm API çağrıları `services/api/` altında merkezi bir katman üzerinden yapılmalıdır:

```typescript
// services/api/client.ts
const API_BASE = "https://portfolio-server-a4j5.vercel.app/api";

export async function fetchAssetPrice(
  type: Asset["type"],
  identifier: string,
): Promise<ApiResponse<AssetData>> {
  const endpoints = {
    crypto: `/crypto?symbol=${identifier}`,
    stock: `/stock?symbol=${identifier}`,
    fund: `/fund?symbol=${identifier}`, // symbol veya code kabul eder
    currency: `/currency?from=${identifier}`,
    commodity: `/gold?code=${identifier}`,
  };
  return fetch(`${API_BASE}${endpoints[type]}`).then((r) => r.json());
}
```

## Kripto Symbol Normalizasyonu

API, hem `BTCUSDT` hem de `BTC` formatını kabul eder. Frontend'de tutarlılık için:

- Storage'da her zaman `BTCUSDT` formatı kullanın
- Kullanıcıya gösterirken `BTC` olarak gösterin (USDT suffix'ini gizleyin)

```typescript
// utils/crypto.ts
export const normalizeCryptoSymbol = (symbol: string) =>
  symbol.toUpperCase().endsWith("USDT") ? symbol : `${symbol}USDT`;

export const displayCryptoSymbol = (symbol: string) =>
  symbol.replace(/USDT$/i, "");
```

## USDT → TRY Dönüşümü

Kripto fiyatları USD cinsinden gelir. TRY'ye çevirmek için:

```typescript
// hooks/useTRYConversion.ts
export function useTRYConversion() {
  const { data: usdRate } = useQuery({
    queryKey: ["currency", "USDTRY"],
    queryFn: () => fetch(`${API_BASE}/currency?from=USD`).then((r) => r.json()),
    staleTime: 5 * 60 * 1000, // 5 dakika cache
  });

  const convertToTRY = (usdPrice: number) => {
    if (!usdRate?.data?.[0]?.price) return null;
    return usdPrice * usdRate.data[0].price;
  };

  return { convertToTRY, rate: usdRate?.data?.[0]?.price };
}
```

## Altın Arama Turkish Karakter Normalizasyonu

Altın arama API'si Turkish karakter kabul etmez. Frontend'de normalize edin:

```typescript
// utils/turkish.ts
export const normalizeTurkish = (str: string) =>
  str
    .replace(/[ğĞ]/g, "g")
    .replace(/[üÜ]/g, "u")
    .replace(/[şŞ]/g, "s")
    .replace(/[ıİ]/g, "i")
    .replace(/[öÖ]/g, "o")
    .replace(/[çÇ]/g, "c")
    .toLowerCase();

// Kullanım: searchGold(normalizeTurkish(query))
```

---

1. Skeleton Screens: Veri çekilirken boş beyaz ekran yerine gri placeholder kutular kullan.
1. Error Boundaries: API çökerse uygulamayı patlatma, en son saklanan (cache) fiyatı göster ve kullanıcıya "Fiyatlar güncellenemedi" uyarısı ver.
1. Atomic Components: Butonlar, inputlar ve kartlar components/ui/ altında küçük parçalar halinde olsun.
1. Responsive tasarım: Her zaman korunacak düşük-yüksek çözünürlük arasında tasarım bozulması olmayacak.
1. Data Transformation: API'den gelen ham veriler, UI'a ulaşmadan önce merkezi bir helper fonksiyonu ile Asset tipine standardize edilmelidir.
1. Resilience (Esneklik): Eğer bir varlığın fiyatı API'den çekilemiyorsa (internet yoksa veya API limitine takılındıysa), lastPrice (son başarılı fiyat) gösterilmeli ve fiyatın yanına küçük bir "ünlem/uyarı" ikonu konulmalıdır.
1. Gelecekte MMKV veya SQLite’a geçilebilir, storage adapter pattern korunacaktır.
1. Aynı symbol+type tekrar eklenirse amount artırılır
1. Maliyet hesabı şu formüller güncellenir
   yeni maliyet = ((eski adet x eski maliyet) + (yeni adet x yeni fiyat))/toplam adet ayrı fetcher yazın (CryptoFetcher, StockFetcher, vs.)
1. Offline durumda AsyncStorage’dan cache’lenmiş fiyatları gösterin. Yukarıda en son çekilen fiyatla gibi uyarı gösterilir
1. Fiyat güncelleme her 300 sn'de bir olsun ama app foreground'dayken (AppState ile kontrol et).
1. Para birimi her zaman TRY bazlı göster (döviz ve kripto için USDT → TRY dönüşümü yap).
1. Dark mode otomatik destekle (NativeWind + Appearance).
1. Rate limiting: Özellikle ücretsiz API'ler için retry stratejisi
1. Timeout değerleri: Her API için max bekleme süresi (örn: 5sn)
1. Helper Functions: calculateWeightedAverage isminde bir yardımcı fonksiyon tanımla.
1. Data Fetching: Binance isteğine USDTTRY paritesini de ekle (Zincirleme istek veya Promise.all).
1. UX: Arama input'una debounce (300-500ms) uygulanacağını not düş.
1. • Debounce (Gecikmeli Arama): Kullanıcı "THY" yazarken her harfte istek atma. Kullanıcı yazmayı bıraktıktan 500ms sonra istek at. useDebounce hook'u kullan.
1. • Loading State: Arama yapılırken listenin hafifçe silikleşmesi veya şık bir "Spinner" dönmesi gerekir.
1. • Error Handling: API boş dönerse "Sonuç bulunamadı" yazan tatlı bir ikon/görsel koy.
1. Backup & Sync Strategy (iCloud & Google Drive)
   5.1. Strateji Vizyonu
   Uygulama "Offline-First" prensibiyle çalıştığı için veriler öncelikle AsyncStorage üzerinde tutulur. Ancak cihaz değişikliği veya veri kaybı riskine karşı, kullanıcıların verilerini kendi bulut hesaplarına (iCloud/Drive) yedekleyebilmesi ve bu cihazlar arasında senkronizasyon yapabilmesi sağlanacaktır.
   5.2. Teknik Altyapı
   Platform Teknoloji Fonksiyon
   iOS Backup react-native-cloud-store veya iCloud Document Sync iOS cihazlar arasında otomatik ve sessiz senkronizasyon.
   Android Backup react-native-google-signin + Google Drive API Google Drive'da "App Data Folder" (gizli klasör) kullanarak yedekleme.
   Format Standartlaştırılmış JSON Yedek dosyası vibe_backup_YYYYMMDD.json formatında saklanır.
   5.3. Yedekleme Akışı (Workflow)
1. Otomatik Yedekleme (Auto-Sync): Uygulama her kapandığında veya önemli bir varlık eklendiğinde (debounce ile), AsyncStorage içeriği JSON formatına serialize edilir ve buluta "Sessiz Yedek" (Silent Backup) olarak gönderilir.
1. Conflict Resolution (Çakışma Yönetimi): \* Buluttaki dosya ile yereldeki dosya arasında updatedAt (timestamp) karşılaştırması yapılır.
   o Her zaman "En Son Güncellenen Veri Kazanır" (Last Write Wins) kuralı uygulanır.
1. Manuel Yedekleme/Geri Yükleme: Ayarlar sayfasında kullanıcının manuel olarak "Şimdi Yedekle" veya "Yedekten Geri Yükle" diyebileceği bir UI alanı bulunur.
   5.4. Backup Veri Şeması (JSON)
   Yedekleme dosyasının yapısı, tutarlılık için şu şekilde olacaktır:
   JSON
   {
   "version": "1.0",
   "lastSync": "2024-05-21T16:00:00Z",
   "assets": [
   {
   "id": "uuid-123",
   "symbol": "BTCUSDT",
   "amount": 0.5,
   "costBasis": 32100,
   "type": "crypto",
   "updatedAt": "2024-05-21T15:45:00Z"
   }
   ],
   "settings": {
   "currency": "TRY",
   "theme": "dark"
   }
   }
   5.5. Implementation Rules (Yedekleme)
   • Privacy First: Kullanıcının verileri hiçbir zaman geliştiricinin sunucusuna gitmez. Veri sadece kullanıcının kendi bulut hesabında (iCloud/Drive) kalır.
   • App Data Folder: Google Drive tarafında yedekler, kullanıcının ana Drive klasöründe değil, uygulamanın özel (gizli) appDataFolder alanında saklanır. Böylece kullanıcı dosyayı yanlışlıkla silemez.
   • Offline Handling: İnternet yoksa yedekleme işlemi kuyruğa alınır ve cihaz online olduğu ilk an (NetInfo ile kontrol edilerek) işlem tamamlanır.
