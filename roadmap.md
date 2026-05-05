# Vibe-Portfolio App - AI Agent Development Roadmap

## Project Overview

A portfolio management app for tracking Crypto, Stocks, Funds, Currency, and Commodities. Offline-first approach with local storage, real-time price updates, and cloud backup support.

## Tech Stack

- **Framework:** Expo (React Native) with TypeScript
- **Navigation:** Expo Router (File-based)
- **Storage:** AsyncStorage (with adapter pattern for future MMKV/SQLite migration)
- **Data Fetching:** TanStack Query v5
- **Styling:** NativeWind (Tailwind CSS)
- **Widget:** @bittingz/expo-widgets (iOS + Android)

## API Base URL

```
Production: https://portfolio-server-a4j5.vercel.app/api
```

---

## Phase 1: Project Setup & Foundation

### 1.1 Initialize Project

- Create Expo project with TypeScript template: `npx create-expo-app@latest --template tabs`
- Configure Expo Router for file-based navigation
- Set up NativeWind with dark/light theme support using `Appearance` API

### 1.2 Directory Structure

Create the following folder structure:

```
app/                    # Expo Router pages
├── (tabs)/
│   ├── index.tsx       # Dashboard (Home)
│   ├── settings.tsx    # Settings page
├── search/
│   └── index.tsx       # Asset Selection page
├── _layout.tsx         # Root layout
components/
├── ui/                 # Atomic UI components (Button, Input, Card, Badge, Spinner, Skeleton)
├── assets/             # Asset-related components (AssetCard, AssetList)
├── common/             # Shared components (EmptyState, ErrorBoundary, StaleIndicator)
services/
├── api/
│   ├── client.ts       # Base API client
│   ├── fetchers/       # CryptoFetcher, StockFetcher, FundFetcher, CurrencyFetcher, GoldFetcher
│   └── batch.ts        # Batch price fetching
├── storage/
│   ├── adapter.ts      # Storage adapter interface
│   └── asyncStorage.ts # AsyncStorage implementation
hooks/
├── useAssets.ts        # Asset CRUD operations
├── useCurrency.ts      # Currency context and conversion
├── useTRYConversion.ts # USDT → TRY conversion
├── useDebounce.ts      # Debounce hook for search
├── useAppState.ts      # App foreground/background detection
utils/
├── crypto.ts           # normalizeCryptoSymbol, displayCryptoSymbol
├── turkish.ts          # normalizeTurkish for gold search
├── currency.ts         # convertCurrency, formatPrice
├── calculations.ts     # calculateWeightedAverage
types/
├── asset.ts            # Asset, AssetType interfaces
├── api.ts              # ApiResponse, AssetData interfaces
├── settings.ts         # Settings, Currency types
constants/
├── api.ts              # API endpoints, timeouts
├── config.ts           # App configuration
```

### 1.3 TypeScript Types

Define in `types/`:

```typescript
// types/asset.ts
interface Asset {
  id: string;
  type: "crypto" | "stock" | "fund" | "currency" | "commodity";
  symbol: string;
  name: string;
  amount: number;
  costBasis?: number;
  originalCurrency: "USD" | "TRY" | "EUR";
  updatedAt: string;
  lastPrice: number;
  currentPrice?: number;
}

// types/api.ts
interface ApiResponse<T> {
  success: boolean;
  data: T[] | null;
  count: number;
  error: string | null;
  errorCode: string;
  message: string | null;
  timestamp: string;
}

interface AssetData {
  symbol: string;
  name: string;
  price: number | null;
  source: string;
  type: "crypto" | "stock" | "fund" | "currency" | "commodity";
}

// types/settings.ts
type DisplayCurrency = "TRY" | "USD" | "EUR";

interface Settings {
  displayCurrency: DisplayCurrency;
  theme: "light" | "dark" | "system";
  lastBackup?: string;
}
```

---

## Phase 2: Storage Layer

### 2.1 Storage Adapter Pattern

Create abstract interface for future migration:

```typescript
// services/storage/adapter.ts
interface StorageAdapter {
  getAssets(): Promise<Asset[]>;
  saveAssets(assets: Asset[]): Promise<void>;
  getSettings(): Promise<Settings>;
  saveSettings(settings: Settings): Promise<void>;
  getExchangeRates(): Promise<ExchangeRates>;
  saveExchangeRates(rates: ExchangeRates): Promise<void>;
}
```

### 2.2 AsyncStorage Implementation

Implement `StorageAdapter` using AsyncStorage with JSON serialization.

### 2.3 Asset CRUD Operations

- `addAsset()`: If same symbol+type exists, increase amount and recalculate costBasis
- `updateAsset()`: Update amount or costBasis
- `deleteAsset()`: Remove asset from list
- `getAssets()`: Return all assets

### 2.4 Cost Basis Calculation

```typescript
// utils/calculations.ts
function calculateWeightedAverage(
  oldAmount: number,
  oldCost: number,
  newAmount: number,
  newPrice: number,
): number {
  return (oldAmount * oldCost + newAmount * newPrice) / (oldAmount + newAmount);
}
```

---

## Phase 3: API Client Layer

### 3.1 Base Client

Create centralized fetch wrapper with:

- 5 second timeout
- Error handling by error codes
- Rate limit awareness (30 req/60s)

### 3.2 Individual Fetchers

Each fetcher in `services/api/fetchers/`:

- `CryptoFetcher`: `/api/crypto?symbol=X`, normalize to BTCUSDT format
- `StockFetcher`: `/api/stock?symbol=X`
- `FundFetcher`: `/api/fund?symbol=X`
- `CurrencyFetcher`: `/api/currency?from=X`
- `GoldFetcher`: `/api/gold?code=X`
- `SearchFetcher`: `/api/search/{type}?q=X` (use normalizeTurkish for gold)

### 3.3 Batch API

Use `/api/batch?assets=TYPE:SYMBOL,...` for dashboard refresh.

### 3.4 Exchange Rates

Fetch and cache USD/TRY, EUR/TRY, EUR/USD rates. Cache for 5 minutes.

### 3.5 Currency Conversion Hook

```typescript
// hooks/useCurrency.ts
- Get displayCurrency from settings
- Provide convertTo(amount, fromCurrency) function
- Return formatted price with currency symbol (₺, $, €)
```

---

## Phase 4: UI Components

### 4.1 Atomic Components (`components/ui/`)

- `Button`: Primary, secondary, ghost variants
- `Input`: Text input with label and error state
- `Card`: Container with shadow and rounded corners
- `Badge`: Small colored labels for asset types
- `Spinner`: Loading indicator
- `Skeleton`: Placeholder shimmer effect for loading states

### 4.2 Asset Components (`components/assets/`)

- `AssetCard`: Displays symbol, name, amount, price, % change, stale indicator
- `AssetList`: FlatList with swipe actions (delete/edit)
- `TotalValueCard`: Large card showing total portfolio value

### 4.3 Common Components (`components/common/`)

- `EmptyState`: Onboarding illustration for empty portfolio
- `ErrorBoundary`: Catch errors, show last cached data with warning
- `StaleIndicator`: Warning icon for outdated prices

---

## Phase 5: Dashboard (Home) Page

### 5.1 Layout

- `TotalValueCard` at top (animated number updates)
- `AssetList` below with pull-to-refresh
- FAB button for adding new assets

### 5.2 Data Flow

1. On mount: Load assets from AsyncStorage immediately
2. Trigger batch API call in background
3. Update prices as they arrive (re-render)
4. Save updated prices to AsyncStorage

### 5.3 Auto Refresh

- Use `AppState` to detect foreground
- Refresh prices every 300 seconds when app is active
- Stop refresh when app is in background

### 5.4 Offline Mode

- If API fails, show `lastPrice` with `StaleIndicator`
- Display "Fiyatlar güncellenemedi" toast

### 5.5 Swipe Actions

- Swipe left: Delete asset (with confirmation)
- Swipe right: Edit asset (opens Amount Entry modal)

### 5.6 Haptic Feedback

Add haptic feedback on:

- Pull-to-refresh
- Asset delete
- FAB press

---

## Phase 6: Asset Selection (Search) Page

### 6.1 Category Tabs

Horizontal tabs: Kripto | Hisse | Fon | Döviz | Altın

### 6.2 Search Bar

- Debounce input by 400ms using `useDebounce` hook
- Show loading spinner during search
- Use `normalizeTurkish()` for gold searches

### 6.3 Results List

- Display search results as selectable list items
- Empty state: "Sonuç bulunamadı" with illustration
- On item press: Open Amount Entry modal with selected asset

### 6.4 Default Lists

When no search query, show popular items:

- Crypto: Top 20 by market cap
- Stock: BIST 30
- Fund: Popular funds
- Currency: USD, EUR, GBP
- Gold: Gram Altın, Çeyrek, Yarım, Tam

---

## Phase 7: Amount Entry Modal

### 7.1 Modal UI

- Asset info header (symbol, name, current price)
- Amount input (numeric keyboard)
- Optional: Cost basis input (for tracking profit/loss)
- Save and Cancel buttons

### 7.2 Save Logic

```typescript
if (assetExists(symbol, type)) {
  // Merge: increase amount, recalculate costBasis
  newCostBasis = calculateWeightedAverage(old, new);
} else {
  // Add new asset
}
saveToAsyncStorage();
navigateBackToDashboard();
```

### 7.3 Validation

- Amount must be positive number
- Show inline error messages

---

## Phase 8: Settings Page

### 8.1 Display Currency

- Picker/Dropdown: TRY (default) | USD | EUR
- On change: Recalculate all displayed prices

### 8.2 Theme

- Options: Light | Dark | System
- Use NativeWind + Appearance API

### 8.3 Backup Section

- "Son Yedekleme: [tarih]" info
- "Şimdi Yedekle" button
- "Yedekten Geri Yükle" button

### 8.4 About

- App version
- GitHub link
- Privacy policy

---

## Phase 9: Offline & Resilience

### 9.1 NetInfo Integration

- Detect online/offline status
- Show banner when offline: "Çevrimdışı - Son kaydedilen fiyatlar gösteriliyor"

### 9.2 Cache Strategy

- Always show cached data first
- Update from API in background
- If API fails, keep showing cached with stale indicator

### 9.3 Queue Mechanism

- Queue failed operations
- Retry when back online

---

## Phase 10: Backup & Sync (iCloud/Google Drive)

### 10.1 Package

Use `react-native-cloud-store` (iOS) and `react-native-google-signin` + Drive API (Android)

### 10.2 Backup Format

```json
{
  "version": "1.0",
  "lastSync": "2026-01-25T16:00:00Z",
  "assets": [...],
  "settings": {
    "displayCurrency": "TRY",
    "theme": "dark"
  }
}
```

### 10.3 Auto Backup

- Trigger on app close or significant changes
- Use debounce to prevent excessive writes

### 10.4 Conflict Resolution

- Compare `lastSync` timestamps
- Last Write Wins strategy

### 10.5 Privacy

- Data stored only in user's cloud account (iCloud/Drive appDataFolder)
- Never sent to developer servers

---

## Phase 11: Widget (Post-MVP)

### 11.1 Setup

- Configure EAS Build for development builds
- Install `@bittingz/expo-widgets`

### 11.2 iOS Widget (Swift)

- Create WidgetKit extension
- Use SwiftUI for widget view
- Configure App Groups for data sharing
- Display: Total value, top 3 assets, last update time

### 11.3 Android Widget (Kotlin)

- Create AppWidgetProvider
- Use SharedPreferences for data sharing
- Match iOS widget design

### 11.4 Data Sync

- On every price update, write to shared storage
- Widget reads from shared storage on timeline refresh

---

## Implementation Rules

### Code Quality

1. Use TypeScript strict mode
2. All components must be functional with hooks
3. Use `memo` and `useCallback` for performance
4. Keep components small and focused

### API Handling

1. All API calls go through `services/api/client.ts`
2. 5 second timeout for all requests
3. Retry once on failure, then show cached data
4. Handle all error codes appropriately

### UX Requirements

1. Skeleton screens during loading (never blank white screen)
2. Pull-to-refresh on all lists
3. Haptic feedback on important actions
4. Smooth animations for price updates
5. Responsive design for all screen sizes

### Data Rules

1. Crypto symbols: Store as `BTCUSDT`, display as `BTC`
2. All prices converted to `displayCurrency` before showing
3. Cost basis uses weighted average on duplicate adds
4. Always store `originalCurrency` with each asset

### Offline Rules

1. Show cached data immediately on app open
2. Update from API in background
3. Stale prices get warning indicator
4. Queue operations when offline

---

## File Reference

See `app_design.md` for:

- Complete API documentation with all endpoints
- Response schemas and error codes
- Rate limiting details
- Backup JSON schema
