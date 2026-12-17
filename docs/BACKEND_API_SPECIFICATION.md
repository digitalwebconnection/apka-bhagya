# Astro Frontend → Backend API Specification & Visual Page Guide

> **Purpose:** Complete page-by-page reference for the backend developer. Every page includes its route, UI screenshot, exact input parameters, required API response structure (TypeScript + field counts), concrete JSON examples, and current frontend data status.

---

## Table of Contents

1. [Global Architecture & Shared Data](#1-global-architecture--shared-data)
2. [Page-by-Page Breakdown & API Contracts](#2-page-by-page-breakdown--api-contracts)
   - [2.1 Home (`/`)](#21-home-)
   - [2.2 About (`/about`)](#22-about-about)
   - [2.3 Services Catalog (`/services`)](#23-services-catalog-services)
   - [2.4 Service Detail Placeholder (`/services/:slug`)](#24-service-detail-placeholder-servicesslug)
   - [2.5 Daily Horoscope (`/services/daily-horoscope/:sign?`)](#25-daily-horoscope-servicesdaily-horoscopesign)
   - [2.6 Free Kundli Form (`/free-kundli`)](#26-free-kundli-form-free-kundli)
   - [2.7 Free Kundli Result (`/free-kundli/result`)](#27-free-kundli-result-free-kundliresult)
   - [2.8 Kundli Matching Form (`/services/kundli-matching`)](#28-kundli-matching-form-serviceskundli-matching)
   - [2.9 Kundli Matching Result (`/services/kundli-matching/result`)](#29-kundli-matching-result-serviceskundli-matchingresult)
   - [2.10 Dasha Calculator Form (`/services/dasha-calculator`)](#210-dasha-calculator-form-servicesdasha-calculator)
   - [2.11 Dasha Result (`/services/dasha-result`)](#211-dasha-result-servicesdasha-result)
   - [2.12 Daily Panchang (`/services/panchang`)](#212-daily-panchang-servicespanchang)
   - [2.13 FAQ (`/faq`)](#213-faq-faq)
   - [2.14 Contact (`/contact`)](#214-contact-contact)
   - [2.15 404 Not Found (`*`)](#215-404-not-found-)
3. [Shared Lookup & Consultation APIs](#3-shared-lookup--consultation-apis)
4. [Backend MVP Build Order](#4-backend-mvp-build-order)

---

## 1. Global Architecture & Shared Data

- **Auth / User State:** None. All routes are public; no login or JWT is currently implemented.
- **Persistence Keys:**
  - `localStorage`: `astro-theme-mode` (`"auto" | "day" | "night"`), `astro:selectedHoroscopeSign`, `astro:kundliChartStyle` (`"north" | "south"`).
  - `sessionStorage`: `astro:freeKundliInput`, `astro:kundliMatchingInput`, `astro:dashaFormInput`.
- **Environment Variables:** `VITE_PANDIT_WHATSAPP`, `VITE_PANDIT_PHONE` (used in `src/data/pandits.ts`).
- **Existing Third-Party Calls:**
  - `https://get.geojs.io/v1/ip/geo.json` (IP geolocation on Home Panchang widget).
  - `https://api.sunrise-sunset.org/json` (sunrise/sunset on Home Panchang widget).
  - `astronomy-engine` (`^2.1.19`) for client-side ephemeris in `TodayPanchangSection` and `liveRunningNow.ts`.

---

## 2. Page-by-Page Breakdown & API Contracts

### 2.1 Home (`/`)

- **Page Component:** `src/pages/Home/Home.tsx`
- **Sections:** `Hero`, `ServicesGrid`, `DailyHoroscopeSection`, `AllToolsGridSection`, `TodayPanchangSection`, `TestimonialsSection`, `FaqSection` (`ChatDrawer`), `FinalCTA`.
- **Current Data Status:** Mix of static arrays (`ASTROLOGY_SERVICES` [9 items], `TESTIMONIALS` [6 items], `HOME_FAQS` [4 items], `PANDIT_PROFILES` [4 items]), mocked horoscope readings, and client-side `astronomy-engine` + `geojs.io` + `sunrise-sunset.org` for today's Panchang.

![Home Page](./screenshots/01-home.png)

#### Data & API Needs on Home
1. **Daily Horoscope Preview (`DailyHoroscopeSection`)**: Calls `GET /api/v1/horoscope/:sign?period=today` (12 signs).
2. **Today's Panchang Widget (`TodayPanchangSection`)**: Calls `GET /api/v1/panchang?date=YYYY-MM-DD&lat=...&lon=...&tz=...`.
3. **Talk to Pandit Drawer (`ChatDrawer`)**: Calls `POST /api/v1/consultations/chat` and `GET /api/v1/pandits`.

**Example (`ChatDrawer` Request & Response):**
```json
// POST /api/v1/consultations/chat
// Request
{
  "message": "When will my Jupiter Mahadasha start?",
  "sessionId": "anon-8f2a"
}

// Response
{
  "reply": "Share your birth date, time, and birthplace so our Pandit can check your exact Vimshottari Dasha.",
  "suggestedPandit": {
    "id": "pandit-1",
    "name": "Pandit A. (Sample)",
    "status": "Online",
    "whatsappNumber": "919999900000"
  }
}
```

---

### 2.2 About (`/about`)

- **Page Component:** `src/pages/About/About.tsx` → `AboutContent`
- **Current Data Status:** Static editorial JSX ("Grounded Astrology for Modern Life").
- **Backend API Needed:** None (static CMS optional).

![About Page](./screenshots/02-about.png)

---

### 2.3 Services Catalog (`/services`)

- **Page Component:** `src/pages/Services/Services.tsx` → `ServicesCatalog`
- **Current Data Status:** Static `ASTROLOGY_SERVICES` array (9 items) in `src/data/services.ts`.
- **Backend API Needed:** Optional `GET /api/v1/services` if made dynamic.

![Services Page](./screenshots/03-services.png)

**Shape (`AstrologyService`, 9 items):**
```ts
interface AstrologyService {
  slug: string;
  name: string;
  description: string;
  tag: string;
  category: "Charts" | "Matching" | "Daily";
  featured: boolean;
  previewKey: "kundli" | "matching" | "tithi" | "dasha" | "horoscope" | "love" | "partner" | "relocation" | "learn";
  related: string[];
  constellationPos: { x: number; y: number };
}
```

**Example:**
```json
{
  "slug": "kundli-generator",
  "name": "Kundli",
  "description": "Complete Vedic birth chart with Lagna, houses, and planetary degrees.",
  "tag": "Most used",
  "category": "Charts",
  "featured": true,
  "previewKey": "kundli",
  "related": ["kundli-matching", "dasha-calculator", "learn-vedic-astrology", "daily-horoscope"],
  "constellationPos": { "x": 14, "y": 26 }
}
```

---

### 2.4 Service Detail Placeholder (`/services/:slug`)

- **Page Component:** `src/pages/ServiceDetail/ServiceDetail.tsx` → `ServiceDetailContent`
- **Current Data Status:** Generic placeholder for 4 services without dedicated pages:
  - `/services/love-calculator`
  - `/services/business-partner-match`
  - `/services/relocation-score`
  - `/services/learn-vedic-astrology`

![Service Detail Placeholder Page](./screenshots/04-service-detail.png)

#### Planned Backend Endpoints (when these 4 pages are built)
| Feature | Method | Endpoint | Input | Output Summary |
|---|---|---|---|---|
| Love Calculator | `POST` | `/api/v1/tools/love-match` | Partner A & B names + DOB/birthplace | `{ scorePercent, elementHarmony, strengths[], cautions[] }` |
| Business Partner Match | `POST` | `/api/v1/tools/business-match` | Partner A & B birth details + business type | `{ compatibilityScore, mercuryJupiterAlignment, roleSplitAdvice }` |
| Relocation Score | `POST` | `/api/v1/tools/relocation` | Birth details + target city (`CityOption`) | `{ cityScore, careerImpact, homePeace, bestDirections[] }` |

---

### 2.5 Daily Horoscope (`/services/daily-horoscope/:sign?`)

- **Page Component:** `src/pages/DailyHoroscope/DailyHoroscope.tsx`
- **Sections:** `HoroscopeHeader`, `MainReadingCard`, `LuckyPanel`, `LifeAreaCards`, `OtherSigns`, `BottomCta` (plus `MonthlyBreakdown` / `YearlyBreakdown` for respective periods).
- **Current Data Status:** Mocked in `src/lib/horoscopeService.ts` + `src/data/horoscope/mockReadings.ts` (`meta.isSample: true`).

![Daily Horoscope Page](./screenshots/05-daily-horoscope.png)

#### API Contract
- **Endpoint:** `GET /api/v1/horoscope/:sign`
- **Path Param:** `sign`: `"aries" | "taurus" | "gemini" | "cancer" | "leo" | "virgo" | "libra" | "scorpio" | "sagittarius" | "capricorn" | "aquarius" | "pisces"` (12 signs)
- **Query Params:** `period`: `"today" | "tomorrow" | "monthly" | "yearly"`, `date` (optional `YYYY-MM-DD`)

**Response Shape (`HoroscopeResult`):**
```ts
interface AreaReading {
  score: number;      // 0-100
  summary: string;
  details: string;
}

interface LuckyFacts {
  colour: string;
  colourHex: string;
  number: string;
  mood: string;
  direction: string;
  compatibleSign: string;
}

interface HoroscopeResult {
  period: "today" | "tomorrow" | "monthly" | "yearly";
  meta: {
    isSample: boolean;
    dateLabelIst: string;
    periodLabel: string;
    updatedLabel: string;
  };
  signInfo: {
    id: string;
    slug: string;
    name: string;
    vedic: string;
    glyph: string;
    dates: string;
    element: string;
    modality: "Cardinal (Chara)" | "Fixed (Sthira)" | "Mutable (Dwiswabhava)";
    rulingPlanet: string;
    symbol: string;
    keywords: string[]; // 3 items
    luckyColor: string;
    luckyNumber: string;
    scores: { love: number; career: number; vitality: number };
    reading: string;
  };
  overview: string;
  scores: { love: number; career: number; health: number; finance: number };
  areas: {
    love: AreaReading;
    finance: AreaReading;
    career: AreaReading;
    health: AreaReading;
  };
  lucky: LuckyFacts;
  weeks?: Array<{ week: string; theme: string; guidance: string }>;     // 4 items if period=monthly
  quarters?: Array<{ quarter: string; theme: string; focus: string }>; // 4 items if period=yearly
  bestMonths?: string[];    // 3 items if period=yearly
  carefulMonths?: string[]; // 2 items if period=yearly
}
```

**Example Response (`aries` / `today`):**
```json
{
  "period": "today",
  "meta": {
    "isSample": false,
    "dateLabelIst": "Monday, 14 Dec 2026 (IST)",
    "periodLabel": "Horoscope Today",
    "updatedLabel": "Updated daily"
  },
  "signInfo": {
    "id": "aries",
    "slug": "aries",
    "name": "Aries",
    "vedic": "Mesha",
    "glyph": "♈︎",
    "dates": "Mar 21 – Apr 19",
    "element": "Agni · Fire",
    "modality": "Cardinal (Chara)",
    "rulingPlanet": "Mars (Mangala)",
    "symbol": "The Ram",
    "keywords": ["Initiative", "Courage", "Clarity"],
    "luckyColor": "Warm Saffron",
    "luckyNumber": "9",
    "scores": { "love": 84, "career": 92, "vitality": 88 },
    "reading": "Decisive energy favors bold career conversations before noon. Avoid rushing financial commitments late in the day."
  },
  "overview": "Decisive energy favors bold career conversations before noon.",
  "scores": { "love": 82, "career": 93, "health": 87, "finance": 89 },
  "areas": {
    "love": { "score": 82, "summary": "Warm listening deepens trust.", "details": "Under Mars (Mangala)'s steady influence..." },
    "finance": { "score": 89, "summary": "Review recurring expenses.", "details": "Earth and transit harmonies..." },
    "career": { "score": 93, "summary": "Focused execution on one priority task.", "details": "Your cardinal nature helps..." },
    "health": { "score": 87, "summary": "Gentle hydration and regular meals.", "details": "Balancing Agni energy..." }
  },
  "lucky": {
    "colour": "Warm Saffron",
    "colourHex": "#F59E0B",
    "number": "9",
    "mood": "Focused & Grounded",
    "direction": "East",
    "compatibleSign": "Leo & Sagittarius"
  }
}
```

---

### 2.6 Free Kundli Form (`/free-kundli`)

- **Page Component:** `src/pages/FreeKundli/FreeKundliPage.tsx`
- **Sections:** `KundliHeroFormSection`, `HowItWorksSection`, `KundliFaqSection`.
- **Form Fields (10 fields in `KundliFormInput`):**
  - `name` (string, ≥ 2 chars)
  - `gender` (`"male" | "female" | "other"`)
  - `day`, `month`, `year` (valid date, 1900–2100, not future)
  - `hour` (1–12), `minute` (0–59), `ampm` (`"AM" | "PM"`), `unknownTime` (boolean)
  - `place` (`CityOption | null` — selected from `INDIAN_CITIES` [21 cities])
- **Submit Flow:** `/free-kundli` → `POST /api/v1/kundli/generate` (currently saves to `sessionStorage` & navigates) → `/free-kundli/result?...`

![Free Kundli Form Page](./screenshots/06-free-kundli.png)

---

### 2.7 Free Kundli Result (`/free-kundli/result`)

- **Page Component:** `src/pages/FreeKundli/KundliResultPage.tsx`
- **Tabs (6):** `BasicTab`, `KundliTab`, `KpTab`, `AshtakvargaTab`, `ChartsTab`, `DashaTab`.
- **Current Data Status:** Mocked via `getMockKundli()` (`src/pages/FreeKundli/data/mockKundli.ts`, `meta.isSample: true`). All 8 files in `FreeKundli/engine/` are 0 bytes.

![Free Kundli Result Page](./screenshots/07-free-kundli-result.png)

#### API Contract
- **Endpoint:** `POST /api/v1/kundli/generate`
- **Request Body (`KundliFormInput`):**
```json
{
  "name": "Aarav",
  "gender": "male",
  "day": "14",
  "month": "5",
  "year": "1998",
  "hour": "9",
  "minute": "30",
  "ampm": "AM",
  "unknownTime": false,
  "place": {
    "id": "new-delhi",
    "name": "New Delhi",
    "state": "Delhi",
    "country": "India",
    "displayName": "New Delhi, Delhi, India",
    "lat": 28.6139,
    "lon": 77.209,
    "timeZone": "Asia/Kolkata"
  }
}
```

- **Response Shape (`MockKundliResult` — 8 top-level keys, counts noted):**
  - `meta`: `{ isSample: boolean; disclaimer: string; generatedAt: string }`
  - `summary`: `{ name, gender, birthDate, birthTime, unknownTime, place, lagnaSign, moonSign, nakshatra }` (9 fields)
  - `basic`:
    - `birthDetails`: `Array<{ label: string; value: string }>` (11 items)
    - `panchang`: `Array<{ label: string; value: string; sub?: string }>` (8 items)
    - `avakhada`: `Array<{ label: string; value: string }>` (12 items)
  - `kundli`:
    - `lagnaChart` & `navamsaChart`: `{ lagnaSignNumber: number; houses: ChartHouseData[] }` (12 houses each, 9 `ChartPlanetItem`s total)
    - `planetsTable`: `PlanetaryPositionRow[]` (9 items)
    - `vimshottariHighlight`: `{ mahadasha, antardasha, pratyantar, balanceAtBirth }`
    - `mahadashas`: `DashaMahaItem[]` (9 items, nested `antardashas` & `pratyantars`)
  - `kp`:
    - `planets`: `KpPlanetRow[]` (9 items: `planet, signLord, starLord, subLord, subSubLord`)
    - `cusps`: `KpCuspRow[]` (12 items: `house, degree, signLord, starLord, subLord`)
    - `significatorPlanets`: `string[]` (9 items)
    - `significators`: `KpSignificatorRow[]` (12 items: `{ house, levels: Record<string, "A"|"B"|"C"|"D"|null> }`)
    - `kpChart`: `{ lagnaSignNumber: number; houses: ChartHouseData[] }` (12 houses)
  - `ashtakvarga`:
    - `sav`: `{ id: "SAV", title: string, totalPoints: number, houseBindus: number[], summary: string }` (12 `houseBindus`)
    - `bav`: `AshtakvargaChartData[]` (8 items: As, Su, Mo, Ma, Me, Ju, Ve, Sa)
    - `strongestHouse`: `number`, `weakestHouse`: `number`
  - `charts`:
    - `vargas`: `VargaChartItem[]` (18 divisional charts: D1, Moon, Sun, D2, D3, D4, D7, D9, D10, D12, D16, D20, D24, D27, D30, D40, D45, D60)
  - `dasha`:
    - `currentSummary`: `{ period, meaning, dates }`
    - `vimshottari` (9 items), `yogini` (8 items), `char` (9 items)

**Example Snippet (Response Excerpt):**
```json
{
  "meta": { "isSample": false, "disclaimer": "", "generatedAt": "2026-12-14T11:30:00Z" },
  "summary": {
    "name": "Aarav",
    "gender": "male",
    "birthDate": "14 May 1998",
    "birthTime": "09:30 AM",
    "unknownTime": false,
    "place": "New Delhi, Delhi, India",
    "lagnaSign": "Karka (Cancer)",
    "moonSign": "Dhanu (Sagittarius)",
    "nakshatra": "Uttara Ashadha (Pada 1)"
  },
  "kundli": {
    "planetsTable": [
      {
        "id": "Su",
        "planet": "Sun (Surya)",
        "sign": "Vrishabha (Taurus)",
        "degree": "00° 23' 31\"",
        "nakshatra": "Krittika",
        "pada": 2,
        "house": 11,
        "retrograde": false,
        "dignity": "Neutral"
      }
    ]
  },
  "ashtakvarga": {
    "sav": {
      "id": "SAV",
      "title": "Sarvashtakvarga (SAV)",
      "totalPoints": 337,
      "houseBindus": [28, 31, 25, 29, 24, 33, 27, 22, 34, 29, 30, 25],
      "summary": "Combined strength across all 12 houses."
    },
    "strongestHouse": 9,
    "weakestHouse": 8
  }
}
```

---

### 2.8 Kundli Matching Form (`/services/kundli-matching`)

- **Page Component:** `src/pages/kundli-matching/KundliMatchingPage.tsx`
- **Sections:** `KundliMatchingHeroSection`, `PartnerDetailsFormSection` (`PartnerDetailsCard`).
- **Form Fields (9 fields × 2 partners: `boy` & `girl`):**
  - Each `PartnerDetails`: `name`, `day`, `month`, `year`, `hour`, `minute`, `ampm` (`"AM" | "PM"`), `unknownTime` (boolean), `place` (`CityOption | null`).
- **Submit Flow:** `/services/kundli-matching` → `POST /api/v1/kundli-matching/calculate` → `/services/kundli-matching/result?bn=...&bd=...&bt=...&bp=...&gn=...&gd=...&gt=...&gp=...`

![Kundli Matching Form Page](./screenshots/08-kundli-matching.png)

---

### 2.9 Kundli Matching Result (`/services/kundli-matching/result`)

- **Page Component:** `src/pages/kundli-matching-result/KundliMatchingResultPage.tsx`
- **Sections:** `ResultHeaderSection`, `AshtakootaDetailsSection`, `ManglikDoshaSection`.
- **Current Data Status:** Synthetic FNV-1a hash in `calculateMatch()` (`src/pages/kundli-matching-result/utils/calculateMatch.ts`).

![Kundli Matching Result Page](./screenshots/09-kundli-matching-result.png)

#### API Contract
- **Endpoint:** `POST /api/v1/kundli-matching/calculate`
- **Request Body:** `{ boy: PartnerDetails, girl: PartnerDetails }`
- **Response Shape (`MatchResultData` — 11 fields, 8 Kootas):**
```ts
interface MatchResultData {
  totalScore: number; // out of 36
  maxScore: 36;
  tier: "weak" | "average" | "good" | "excellent";
  statusLabel: string;
  summaryLine: string;
  conclusionText: string;
  boy: PartnerSummaryInfo;
  girl: PartnerSummaryInfo;
  kootas: KootaResult[]; // 8 items: varna, vashya, tara, yoni, maitri, gana, bhakoot, nadi
  manglikVerdict: string;
  manglikCompatible: boolean;
}
```

**Example Response:**
```json
{
  "totalScore": 26.5,
  "maxScore": 36,
  "tier": "good",
  "statusLabel": "Good Compatibility",
  "summaryLine": "Strong emotional and intellectual alignment with minor temperament adjustments.",
  "conclusionText": "Overall 26.5/36 Gunas indicate a supportive partnership.",
  "boy": {
    "name": "Aarav Sharma",
    "initials": "AS",
    "zodiacSign": "Aries",
    "vedicRashi": "Mesha",
    "dobFormatted": "12 Apr 1997",
    "timeFormatted": "08:15 AM",
    "placeName": "New Delhi, Delhi, India",
    "isManglik": false,
    "manglikLabel": "Non-Manglik",
    "manglikHouseNote": "No Mangal Dosha"
  },
  "girl": {
    "name": "Ananya Verma",
    "initials": "AV",
    "zodiacSign": "Sagittarius",
    "vedicRashi": "Dhanu",
    "dobFormatted": "21 Aug 1999",
    "timeFormatted": "02:20 PM",
    "placeName": "Mumbai, Maharashtra, India",
    "isManglik": false,
    "manglikLabel": "Non-Manglik",
    "manglikHouseNote": "No Mangal Dosha"
  },
  "kootas": [
    {
      "key": "gana",
      "title": "Gana",
      "description": "Daily temperament, nature & social energy",
      "score": 6,
      "maxScore": 6,
      "boyValue": "Deva",
      "girlValue": "Deva",
      "resultNote": "Compatible daily nature with smooth household harmony.",
      "accentHex": "#8B5CF6",
      "dayTintClass": "border-violet-200/80 bg-violet-50/70",
      "nightTintClass": "border-violet-500/25 bg-violet-500/[0.06]"
    }
  ],
  "manglikVerdict": "Both charts are Non-Manglik. No Mars affliction affects marital harmony.",
  "manglikCompatible": true
}
```

---

### 2.10 Dasha Calculator Form (`/services/dasha-calculator`)

- **Page Component:** `src/pages/dasha-calculator/DashaCalculatorPage.tsx`
- **Sections:** `DashaHeroSection`, `FindRunningDashaSection`, `HowToKnowMahadashaSection`.
- **Form Fields (5 user-entered + 2 optional coords in `DashaFormInput`):**
  - `name` (string, ≥ 2 chars)
  - `gender` (`"male" | "female" | "other"`)
  - `birthDate` (`YYYY-MM-DD`, not future)
  - `birthTime` (`HH:mm`, default `"12:00"`)
  - `birthPlace` (string), `lat?: number`, `lon?: number`
- **Submit Flow:** `/services/dasha-calculator` → `POST /api/v1/dasha/vimshottari` → `/services/dasha-result?...`

![Dasha Calculator Form Page](./screenshots/10-dasha-calculator.png)

---

### 2.11 Dasha Result (`/services/dasha-result`)

- **Page Component:** `src/pages/dasha-result/DashaResultPage.tsx`
- **Sections:** `DashaSnapshotSection`, `LifeTimelineSection`, `SubPeriodsBreakdownSection`, `DashaSummarySection`, `WhatEachDashaBringsSection`, `FavourableDashaSection`.
- **Current Data Status:** `calculateVimshottariDasha()` (`src/pages/dasha-calculator/utils/dashaCalculator.ts`) hashes birth input to pick starting Nakshatra, then builds the 120-year 9 × 9 × 9 Dasha tree.

![Dasha Result Page](./screenshots/11-dasha-result.png)

#### API Contract
- **Endpoint:** `POST /api/v1/dasha/vimshottari`
- **Request Body (`DashaFormInput`):**
```json
{
  "name": "Aarav Sharma",
  "gender": "male",
  "birthDate": "1998-05-14",
  "birthTime": "09:30",
  "birthPlace": "New Delhi, Delhi, India",
  "lat": 28.6139,
  "lon": 77.209
}
```

- **Response Shape (`DashaCalculationResult`):**
  - 9 `mahadashas` (`MahadashaPeriod[]`), each containing 9 `antardashas` (`AntardashaPeriod[]`), each containing 9 `pratyantars` (`PratyantarPeriod[]`).
```json
{
  "input": { "name": "Aarav Sharma", "gender": "male", "birthDate": "1998-05-14", "birthTime": "09:30", "birthPlace": "New Delhi, Delhi, India", "lat": 28.6139, "lon": 77.209 },
  "birthNakshatra": "Uttara Ashadha",
  "moonSign": "Capricorn (Makara)",
  "balanceAtBirthText": "Sun (2y 4m remaining at birth)",
  "currentPhaseSummary": "You are currently in Jupiter Mahadasha with Saturn Antardasha and Mercury Pratyantardasha.",
  "currentMahadasha": {
    "id": "maha-jupiter",
    "planet": "Jupiter",
    "years": 16,
    "startDate": "14 Sep 2020",
    "endDate": "14 Sep 2036",
    "startAge": 22,
    "endAge": 38,
    "isCurrent": true,
    "isCompleted": false,
    "progressPercent": 39,
    "reading": "Expands wisdom, mentorship, and long-term growth.",
    "antardashas": [
      {
        "id": "antar-jupiter-saturn",
        "planet": "Saturn",
        "startDate": "02 Nov 2024",
        "endDate": "16 May 2027",
        "durationMonths": 30.4,
        "isCurrent": true,
        "progressPercent": 45,
        "pratyantars": [
          {
            "id": "prat-jupiter-saturn-mercury",
            "planet": "Mercury",
            "startDate": "10 Nov 2026",
            "endDate": "22 Mar 2027",
            "durationDays": 132,
            "isCurrent": true
          }
        ]
      }
    ]
  },
  "mahadashas": []
}
```

---

### 2.12 Daily Panchang (`/services/panchang`)

- **Page Component:** `src/pages/panchang/PanchangPage.tsx`
- **Sections:** `HeroSection`, `SectionSubnav`, `PanchangDetailsSection`, `InauspiciousSection`, `RunningNowSection`.
- **Current Data Status:** Hybrid — main almanac shifts `CANONICAL_PANCHANG_DATA` (`panchang.mock.ts`), while `liveRunningNow.ts` uses `astronomy-engine`.

![Daily Panchang Page](./screenshots/12-panchang.png)

#### API Contract
- **Endpoint:** `GET /api/v1/panchang`
- **Query Params:** `date` (`YYYY-MM-DD`), `cityId` or `lat`, `lon`, `tz` (`Asia/Kolkata`)
- **Response Shape (`PanchangData` — 28 fields):**
  - `city` (`PanchangCity`), `dateIso`, `formattedLongDate`, `formattedShortDate`
  - Sun/Moon timings: `sunrise`, `sunset`, `nextSunrise`, `moonrise`, `moonset`, `sunriseMinutes`, `sunsetMinutes`, `nextSunriseMinutes`, `referenceTimeMinutes`, `baseVedicSeconds`, `lagnaSignNumber`
  - `details`: 11 items (`tithi, nakshatra, yoga, karana, paksha, weekday, shaka, vikram, ritu, amanta, purnimanta`)
  - `celestialTimes`: 4 items (`sunrise, sunset, moonrise, moonset`)
  - `auspiciousHero` + `auspiciousList`, `inauspiciousHero` + `inauspiciousList` (6 items)
  - `runningNow`: 3 items (`tithi, choghadiya, hora`)
  - `planets`: 10 items (Ascendant + 9 planets)
  - `tarabalam`: 11 items, `chandrabalam`: 9 items, `essentials`: 4 items
  - `todayFestivals`, `upcomingFestivals` (3 items)
  - `doGhatiDay`: 15 items, `doGhatiNight`: 15 items

**Example Snippet:**
```json
{
  "city": { "id": "new-delhi", "name": "New Delhi", "state": "Delhi", "country": "India", "displayName": "New Delhi, Delhi, India", "lat": 28.6139, "lon": 77.209, "timeZone": "Asia/Kolkata" },
  "dateIso": "2026-12-14",
  "formattedLongDate": "Monday, 14 December 2026",
  "sunrise": "07:05 AM",
  "sunset": "05:25 PM",
  "auspiciousHero": {
    "id": "abhijit-muhurat",
    "name": "ABHIJIT MUHURAT",
    "start": "11:54 AM",
    "end": "12:35 PM",
    "note": "The victory window. Best for launches and signings.",
    "isHero": true,
    "startMinutes": 714,
    "endMinutes": 755
  },
  "inauspiciousHero": {
    "id": "rahu-kaal",
    "name": "RAHU KAAL",
    "start": "08:22 AM",
    "end": "09:40 AM",
    "note": "Avoid starting anything new",
    "isHero": true,
    "startMinutes": 502,
    "endMinutes": 580
  }
}
```

---

### 2.13 FAQ (`/faq`)

- **Page Component:** `src/pages/FAQ/FAQ.tsx` → `FaqList`
- **Current Data Status:** Static inline `faqs` array (2 items).
- **Backend API Needed:** Optional `GET /api/v1/faqs`.

![FAQ Page](./screenshots/13-faq.png)

---

### 2.14 Contact (`/contact`)

- **Page Component:** `src/pages/Contact/Contact.tsx` → `ContactContent`
- **Current Data Status:** Static email card (`hello@astro.example`); **no form currently exists**.
- **Recommended Backend API:** `POST /api/v1/contact` accepting `{ name, email, phone?, subject, message }` → `{ ok: true, ticketId: string }`.

![Contact Page](./screenshots/14-contact.png)

---

### 2.15 404 Not Found (`*`)

- **Page Component:** `src/pages/NotFound/NotFound.tsx` → `NotFoundContent`
- **Backend API Needed:** None.

![404 Not Found Page](./screenshots/15-not-found.png)

---

## 3. Shared Lookup & Consultation APIs

| Feature | Method | Endpoint | Params / Body | Response Shape |
|---|---|---|---|---|
| **City / Timezone Search** | `GET` | `/api/v1/places/search` | `?q=delhi` | `CityOption[]` (`id, name, state, country, displayName, lat, lon, timeZone`) |
| **Pandit Profiles** | `GET` | `/api/v1/pandits` | `?status=Online` | `PanditProfile[]` (`id, name, initials, role, specialties[], languages[], experience, status, whatsappNumber, phoneNumber`) |
| **Pandit Chat** | `POST` | `/api/v1/consultations/chat` | `{ message, sessionId }` | `{ reply, suggestedPandit }` |
| **Contact Form** | `POST` | `/api/v1/contact` | `{ name, email, phone?, subject, message }` | `{ ok, ticketId }` |

---

## 4. Backend MVP Build Order

1. **Places & Timezone Search (`GET /api/v1/places/search`)** — Required by Free Kundli, Kundli Matching, Dasha Calculator, and Panchang.
2. **Core Ephemeris & Kundli Engine (`POST /api/v1/kundli/generate`)** — Replaces `mockKundli.ts` and empty `FreeKundli/engine/*.ts`.
3. **Dasha & Kundli Matching (`POST /api/v1/dasha/vimshottari`, `POST /api/v1/kundli-matching/calculate`)** — Replaces hash-based calculations.
4. **Daily Horoscope & Panchang (`GET /api/v1/horoscope/:sign`, `GET /api/v1/panchang`)** — Replaces `mockReadings.ts` and `panchang.mock.ts`.
5. **Contact & Pandit Consultation (`POST /api/v1/contact`, `GET /api/v1/pandits`, `POST /api/v1/consultations/chat`)** — Enables real lead capture and consultation routing.
