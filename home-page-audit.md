# Astro Home Page — UX, UI, Conversion & SEO Audit Report

**Audit Date:** December 3, 2026  
**Target:** `http://localhost:5173/` (`src/pages/Home/Home.tsx`)  
**Viewports Audited:** `1440×900` (`audit-home-1440-full.png`), `768×1024` (`audit-home-768-full.png`), `390×844` (`audit-home-390-full.png`)

---

## 1. Executive Summary

- **Overall Launch-Readiness Score:** **58 / 100**
- **Verdict:** **Launch after fixes** (Do **not** launch as-is; fix the Critical/High blockers first.)

### 5 Biggest Strengths
1. **Visual Aesthetic & Dual-Tone Polish:** Cohesive Day (`#FFFFFF` / `#FAF7F2`) and Night (`#0B0907` / `#14100C`) modes with `#FACC15` gold accents, `Playfair Display` + `Inter` typography, and custom 3D WebGL visuals (`HeroAstroScene`, `FinalCTA3DScene`, `Zodiac3DPlanet`).
2. **Real Astronomical Ephemeris:** `TodayPanchangSection` computes live Tithi, Nakshatra, Vara, Sunrise/Sunset, Abhijit Muhurat, and Rahu Kaal using `astronomy-engine` + `sunrise-sunset.org` + IP geolocation, matching Drik Panchang (`Krishna Paksha, Dashami` for Dec 3, 2026).
3. **Zero Ad Clutter vs. Indian Incumbents:** Unlike AstroSage, Drik Panchang, and Prokerala—which bury users under banner ads and popups—Astro feels calm, modern, and trustworthy.
4. **Structured Talk-to-Pandit MVP Flow:** Dedicated `PanditSection` with `ChatPreviewCard`, `PanditCard`, native `<dialog>` `ChatDrawer` (WhatsApp fallback), `CallModal` (`tel:` + callback form), and an `enabled` kill-switch.
5. **FAQ Accordion + JSON-LD Schema:** `FaqSection` ships real `<button>` triggers, `aria-expanded` / `aria-controls`, `prefers-reduced-motion` support, and `FAQPage` JSON-LD structured data.

### 5 Biggest Problems
1. **Runtime 404 Console Error on Every Load:** `HeroAstroScene.tsx` attempts to fetch `/models/astrologer.glb`, which does not exist in `public/`, throwing `Error: Could not load /models/astrologer.glb: Unexpected token '<'` in the console.
2. **Zero On-Page SEO Foundation:** `index.html` has `<title>Astro</title>`, **no** `<meta name="description">`, **no** Open Graph tags, **no** `<link rel="canonical">`, and **two `<h1>` tags** (`Hero` + hidden `ChatDrawer` `<h1>Pandit A. (Sample)</h1>`).
3. **Heavy 3D Bundle & Mobile Scroll-Reveal Risk:** `Environment` chunk is **973.91 kB** (`262.26 kB` gzip) and `index` is **608.89 kB** (`196.49 kB` gzip). On `390px`, `Hero` headline/CTA clips on the right edge (`audit-home-390-full.png`), and `whileInView` `opacity: 0` leaves sections invisible until scrolled into view.
4. **Unverified Trust Claims & Sample Data:** Hero claims `"Trusted by 10,000+ users"` and `"5 out of 5 stars"` with no verifiable source; Hero's `"Today's Tithi: Shukla Panchami"` is hardcoded and contradicts the live Panchang section (`Dashami`); `PanditSection` shows `"(Sample)"` placeholder names.
5. **No Zero-Friction Tool Input Above the Fold & No Language Switcher:** Indian users expect to enter birth details or pick Hindi/Gujarati right away. Currently, users must click through to `/services/...` before entering a single birth date, and there is no Hindi/Gujarati UI toggle.

---

## 2. Competitor Comparison Table

All data below was directly observed by opening each competitor's live homepage at `1440×900` on December 3, 2026.

| Product & URL | Hero Message & Primary CTA | Above-the-Fold Free Tools | Trust Signals | Chat / Call Handling | Languages | Pricing Visibility | Mobile Experience |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Astrotalk**<br>`https://astrotalk.com/`<br>(`comp-astrotalk.png`) | `"India's most accurate astrology platform"`<br>CTA: `Start Free Chat ->` + popup `First Chat FREE` | 4 cards: Chat with Astrologer, Call Astrologer, Daily Horoscope, Get Free Kundli | `"1,240 astrologers online now"`, `"5Cr+ Users guided"`, `"50,000+ Verified astrologers"` | Instant Chat/Call modal + live feed ticker + filterable astrologer directory | Language switcher icon (`अ/A`) in top navbar | `"First Chat FREE"` prominent in navbar & popup; per-min rates on cards | Unverified (not opened at 390px) |
| **AstroSage**<br>`https://www.astrosage.com/`<br>(`comp-astrosage.png`) | `"India's Fastest-Growing AI Startup"` (banner)<br>CTA: `AI Call`, `AI Chat`, `Autonomous AI Agents` | 12 Zodiac quick pills + Rashifal, Kundli, Matching, Today Horoscope links | `"80M+ Downloads"`, `"1.5M+ Daily Active Users"`, `"250M+ AI Questions"` | Top `Chat with Astrologer` pill + horizontal `AI Astrologers` strip | **13+ Indian language pills** (Tamil, Telugu, Kannada, Gujarati, Marathi, Bengali, Hindi, etc.) | Visible per-minute pricing (`₹11/min`–`₹22/min`) directly under each card | Unverified |
| **AstroYogi**<br>`https://www.astroyogi.com/`<br>(`comp-astroyogi.png`) | `"Enjoy your relationship don't stress over it"`<br>CTA: `Consult for FREE >` | 4 quick pills: `Talk`, `Love`, `Horoscope`, `Kundli` + `Top Online Astrologers` | `"25 Years of Timeless Trust"`, `"#1 India's Best Astrology Platform"`, star ratings & review counts (`4.96 \| 5129`) | Direct `CHAT` & `CALL` buttons on every astrologer card + `Free Live Experts` | Language dropdown (`Eng`) in header | Transparent per-min pricing (`₹12/min`, `₹30/min`, `₹125/min`, `FLATDEAL 12`) | Unverified |
| **Drik Panchang**<br>`https://www.drikpanchang.com/`<br>(`comp-drikpanchang.png`) | `"Online Panchang and Hindu Calendar for the world"`<br>CTA: Search bar + `Discover more` | Live Tithi (`10, Margashirsha Krishna Paksha, Dashami`), Samvata, city time | `"devotionally made & hosted in India"`, high-density Vedic ephemeris | None (pure calendar & Panchang utility) | Language switcher (`En`) in top bar + regional calendars (Tamil, Bengali, Malayalam) | Free with display ads; `"Remove Ads"` paid option | Unverified |
| **Prokerala**<br>`https://www.prokerala.com/astrology/`<br>(`comp-prokerala.png`) | `"Free Astrology & Horoscopes"`<br>CTA: Inline `"Make your FREE HOROSCOPE in seconds"` form | Top icon bar: Birth Chart, Kundli Matching, Horoscope, Panchang, Free Kundli, Love Calc | Freshness timestamp (`Updated on Thu, Dec 3 2026 9:05 IST`) | None in primary hero; links to premium reports | English (on `/astrology/`) | Free tools + `"Premium Reports"` link; heavy display ads | Unverified |
| **Co-Star**<br>`https://www.costarastrology.com/`<br>(`comp-costar.png`) | `"Co–Star. The astrology app that deciphers the mystery of human relations through NASA data and biting truth."` | None on web (app-first; `Natal Chart` & `Learn Astrology` in nav) | Press quotes (`New York Times`, `Vogue`, `Vanity Fair`, etc.) + `"NASA data"` | None (automated app insights) | English | Free app download (`Download iOS` / `Download Android`) | Unverified |
| **The Pattern**<br>`https://www.thepattern.com/`<br>(`comp-thepattern.png`) | `"Understand Yourself on a Deeper Level"`<br>CTA: `Google Play` / `App Store` | None on web (`Natal Chart` in nav) | `"4.2★ on the App Store · Used by millions worldwide"` + user review quotes | None | English | Free app download | Unverified |

---

## 3. Section-by-Section Audit

| Section (in DOM Order) | Verdict | Clarity | Visual | Utility | Conv. | Mobile | A11y | Perf | Key Strengths & Weaknesses |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Navbar** (`Navbar.tsx`) | **Improve** | 8 | 9 | 8 | 7 | 8 | 8 | 8 | **Works:** Clean sticky glass bar, Services mega-menu, Day/Night toggle. **Weak:** Brand text says `Apkabhaagya` (`apkabhagya` on mobile) while title/prompt says `Astro`; no Hindi/Gujarati language switcher. |
| **Hero** (`Hero.tsx`) | **Improve** | 7 | 8 | 6 | 6 | 4 | 6 | 4 | **Works:** Clear value prop & strong primary CTA. **Weak:** Throws `/models/astrologer.glb` 404 error; hardcoded `"Shukla Panchami"` contradicts Panchang (`Dashami`); unverified `"10,000+ users"` / 5-star claim; `"See a sample chart"` just scrolls 100px; clips horizontally on `390px` (`audit-home-390-full.png`); `motion.span` breaks `H1` word spacing for screen readers. |
| **ToolsMarquee** (`ToolsMarquee.tsx`) | **Keep** | 8 | 8 | 7 | 7 | 8 | 7 | 8 | **Works:** Smooth marquee listing all 9 tools; pauses on hover/focus. **Weak:** Small link height (`< 44px` tap target on mobile). |
| **ServicesGrid** (`ServicesGrid.tsx`) | **Keep** | 8 | 9 | 8 | 8 | 7 | 8 | 7 | **Works:** 4 core tools with clean `MagicCard` glass & 3D icons. **Weak:** `whileInView` `opacity: 0` hides cards in `audit-home-390-full.png` until scrolled; `h2` has `mt-4` without an eyebrow pill. |
| **DailyHoroscopeSection** (`DailyHoroscopeSection.tsx`) | **Improve** | 8 | 9 | 7 | 7 | 7 | 8 | 7 | **Works:** 12-sign picker, 3D planet, Love/Career/Vitality bars. **Weak:** Readings and scores are static/mocked (not dated to today); defaults to Leo (`Simha`) without explaining why. |
| **AllToolsGridSection** (`AllToolsGridSection.tsx`) | **Improve** | 7 | 9 | 7 | 7 | 7 | 8 | 8 | **Works:** Creative interactive constellation map on desktop; clean card stack on mobile. **Weak:** Desktop constellation relies on hover/focus to reveal tool details, hurting scannability; mobile stack is long. |
| **TodayPanchangSection** (`TodayPanchangSection.tsx`) | **Keep** | 9 | 9 | 9 | 8 | 8 | 9 | 9 | **Works:** Live `astronomy-engine` + `sunrise-sunset.org` sync, interactive Horizon Panorama, city selector + geolocation, Upcoming Muhurat & Kaal countdowns. **Weak:** Hero glass card still hardcodes `"Shukla Panchami"` instead of matching this section. |
| **TestimonialsSection** (`TestimonialsSection.tsx`) | **Rewrite** | 7 | 8 | 6 | 5 | 7 | 7 | 8 | **Works:** Smooth interactive 3D tilt cards. **Weak:** Testimonials appear fabricated/unverifiable for a pre-launch product; 4 unused-import TS errors (`ChevronLeft`, `ChevronRight`, `Sparkles`, `step`) break `tsc -b`; `/images/reviewers/*.jpg` avatars lack real verification. |
| **PanditSection** (`PanditSection.tsx`) | **Improve** | 9 | 8 | 8 | 8 | 7 | 9 | 8 | **Works:** Clean chat preview, native `<dialog>` `ChatDrawer` & `CallModal`, WhatsApp fallback, disclaimer. **Weak:** Placeholder `"(Sample)"` names hurt launch credibility if left enabled; no pricing/free-minute clarity (unlike Astrotalk/AstroYogi); `ChatDrawer` uses `<h1>` creating a duplicate `H1` on Home. |
| **FaqSection** (`FaqSection.tsx`) | **Keep** | 9 | 9 | 9 | 8 | 9 | 9 | 9 | **Works:** Honest copy, smooth height animation, `FAQPage` JSON-LD, `Contact us` & `Chat with a Pandit` card. **Weak:** `/faq` destination page (`FaqList.tsx`) only has 2 placeholder FAQs, creating a jarring mismatch after clicking `"View all FAQs ->"`. |
| **FinalCTA** (`FinalCTA.tsx`) | **Keep** | 9 | 9 | 8 | 9 | 8 | 9 | 7 | **Works:** Interactive 4-intent switcher (`Birth Chart`, `Marriage Match`, `Career & Dasha`, `1-on-1 Guidance`), crystal-clear 3D Glassy Kundli sculpture, Day/Night adaptation. **Weak:** Loads a second WebGL `Canvas` (`FinalCTA3DScene` + `Environment` chunk). |
| **Footer + MobileDock** (`Footer.tsx`, `MobileDock.tsx`) | **Keep** | 8 | 9 | 8 | 7 | 8 | 8 | 8 | **Works:** Clean arc transition, theme switcher (`Auto`/`Day`/`Night`), disclaimer, fixed `MobileDock`. **Weak:** Legal links (`Privacy Policy`, `Terms`, `Disclaimer`) all point to `/faq` instead of dedicated pages. |

---

## 4. Detailed Findings by Discipline

### UX & Conversion
- **[Critical] Contradictory Live Data in Hero vs. Panchang:** Hero displays `Today's Tithi: Shukla Panchami` while `TodayPanchangSection` computes `Dashami`. Users who notice the mismatch immediately distrust calculation accuracy.
- **[High] No Above-the-Fold Quick Input Form:** Astrotalk (`Start Free Chat`) and Prokerala (`Make your FREE HOROSCOPE in seconds`) convert users immediately. Astro forces a navigation click before any birth input.
- **[High] Dead-End Hero Secondary CTA:** `"See a sample chart"` scrolls to `#hero-astro-3d`, which is already visible on desktop. It should open a sample Kundli modal or navigate to a pre-filled sample chart.
- **[High] Incomplete `/faq` Full Page:** Clicking `"View all FAQs ->"` in `FaqSection` (7 thorough FAQs) lands on `/faq` (`FaqList.tsx`), which only displays 2 generic FAQs.
- **[Medium] No Pricing / Free-Tier Clarity on Pandit Cards:** Indian users expect clear `"Free"` or `"₹X/min"` indicators (as seen on Astrotalk, AstroSage, and AstroYogi). Leaving pricing unstated creates hesitation before clicking `Chat` or `Call`.

### Visual Design & Layout
- **[High] `whileInView` Invisible Sections on Mobile (`audit-home-390-full.png`):** Using `initial={{ opacity: 0 }}` with `viewport={{ once: true, amount: 0.25 }}` leaves tall sections invisible until deep scroll, making fast-scrolls and anchor jumps look broken.
- **[Medium] Brand Naming Inconsistency:** Navbar displays `Apkabhaagya` (`apkabhagya` on mobile), `index.html` title says `Astro`, and Footer says `Astro Celestial Studio`. Pick one brand name before launch.

### Trust & Credibility
- **[Critical] Unverified Social Proof & Placeholder Profiles:** `"Trusted by 10,000+ users"` (Hero), hardcoded 5-star testimonials (`TestimonialsSection`), and `"Pandit A. (Sample)"` (`PanditSection`) undermine credibility at launch. Either replace with real beta feedback / hide `PanditSection` via `PANDIT_CONFIG.enabled = false` until real pandits are onboarded, or clearly label beta status.
- **[Medium] Legal Links Point to `/faq`:** `Privacy Policy`, `Terms`, and `Disclaimer` in `Footer` all route to `/faq`, which contains none of those policies.

### Accessibility
- **[High] Duplicate `<h1>` in DOM:** `ChatDrawer.tsx` renders `<h1 id={titleId}>Pandit A. (Sample)</h1>` inside `<dialog>`, resulting in two `<h1>` elements on the Home page. Change `ChatDrawer` and `CallModal` headings to `<h2>` (or render conditionally only when open).
- **[High] 74 Small Tap Targets (`< 44×44px`):** `browser_evaluate` detected 74 interactive links/buttons smaller than 44×44px (e.g., marquee pills, city selector icon, constellation stars, footer links).
- **[Medium] Fragmented `H1` Text for Screen Readers:** `Hero.tsx` splits the `H1` into per-word `motion.span` elements without spaces (`"YourBirthChart,ExplainedinPlainWords"`). Add literal space nodes or `aria-label` on `<h1>`.

### SEO
- **[Critical] Missing Core Meta & Social Tags:** `index.html` has only `<title>Astro</title>` and `viewport`. Missing `<meta name="description">`, `<link rel="canonical">`, Open Graph (`og:title`, `og:description`, `og:image`, `og:url`), and Twitter tags.
- **[Medium] Missing `Organization` / `WebSite` JSON-LD:** `FaqSection` outputs `FAQPage` schema (`jsonLdCount: 1`), but the site lacks `Organization` and `WebSite` schema.

### Performance & Technical
- **[Critical] Broken `/models/astrologer.glb` Fetch:** Console logs `Error: Could not load /models/astrologer.glb: Unexpected token '<', "<!doctype "... is not valid JSON` on every load. Remove the missing GLB loader or add the file.
- **[High] `npm run build` (`tsc -b`) Fails:** `TestimonialsSection.tsx` has 4 unused-variable TypeScript errors (`ChevronLeft`, `ChevronRight`, `Sparkles`, `step`), failing `npm run build` (`tsc -b && vite build`).
- **[High] Heavy WebGL Bundle Payload:** `Environment` chunk is `973.91 kB` (`262.26 kB` gzip) and `index` is `608.89 kB` (`196.49 kB` gzip). Mobile 4G users in Tier-2/3 India will experience slow hydration and high memory usage from two separate `<Canvas>` scenes (`HeroAstroScene` + `FinalCTA3DScene`).
- **[Medium] `THREE.Clock` Deprecation Warnings:** 7 console warnings from Three.js (`THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.`).

### Mobile (`390px`)
- **[Critical] Hero Horizontal Clipping (`audit-home-390-full.png`):** At `390px`, the Hero `<h1>` (`"Your Birth Chart, Explained..."`) and primary CTA button clip off the right edge.
- **[Medium] Vertical Page Length:** Stacking 9 full sections plus two WebGL canvases creates a very long mobile scroll; `AllToolsGridSection` alone renders 9 full cards vertically on mobile.

---

## 5. Prioritized Action Plan

### Fix Before Launch (Critical & High)
1. **Fix `/models/astrologer.glb` 404 Console Error** — Remove the missing GLB fetch or supply the valid `.glb` asset in `public/models/`. (**Effort: S**)
2. **Fix `390px` Hero Overflow/Clipping** — Constrain Hero grid children (`min-w-0`, responsive `h1` wrapping) and verify zero horizontal clipping at `390px`. (**Effort: S**)
3. **Fix `npm run build` (`tsc -b`) Failure** — Remove unused imports/variables in `TestimonialsSection.tsx`. (**Effort: S**)
4. **Add Complete SEO Head Tags** — Update `index.html` with a keyword-rich `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph, and `Organization`/`WebSite` JSON-LD. (**Effort: S**)
5. **Fix Duplicate `<h1>` & Hero `<h1>` Spacing** — Change `ChatDrawer`/`CallModal` headings to `<h2>` and restore spaces between `Hero` `<h1>` word spans. (**Effort: S**)
6. **Sync or Remove Hardcoded Hero Data & Unverified Claims** — Sync Hero's `"Today's Tithi"` with `panchangUtils`, replace `"10,000+ users"` / fake testimonials with honest pre-launch copy, and set `PANDIT_CONFIG.enabled = false` until real pandits & numbers are ready. (**Effort: M**)
7. **Unify Brand Name & Legal Pages** — Standardize `Astro` vs `Apkabhaagya` across Navbar, Title, and Footer, and create real Privacy Policy, Terms, and Disclaimer routes. (**Effort: M**)
8. **Expand `/faq` Page (`FaqList.tsx`)** — Share `HOME_FAQS` (plus additional questions) with `/faq` so `"View all FAQs ->"` delivers full value. (**Effort: S**)

### Fix in First Month
1. **Add Quick Birth-Detail Mini-Form in Hero or Above the Fold** — Let visitors enter DOB/Time/Place directly on the Home page and jump into a pre-computed Kundli. (**Effort: M**)
2. **Code-Split & Lazy-Defer WebGL Scenes** — Gate `FinalCTA3DScene` (and heavy Three.js chunks) with `IntersectionObserver` so below-the-fold 3D assets only download when scrolled near, and disable heavy WebGL on low-end mobile. (**Effort: M**)
3. **Add Hindi & Gujarati Localization Toggle** — Implement `i18n` for core UI labels, Panchang terms, and Horoscope summaries. (**Effort: L**)
4. **Increase Tap Targets to `>= 44×44px`** — Audit and pad the 74 small buttons/links across marquee, footer, and constellation controls. (**Effort: S**)
5. **Make `whileInView` Safe on Short Mobile Viewports** — Lower `viewport.amount` (e.g., `0.05` or CSS/opacity-safe entrance) so sections never appear blank on scroll. (**Effort: S**)

### Nice to Have
1. **Live Daily Horoscope Engine** — Compute daily Rashi predictions dynamically from Moon/transit positions instead of static strings. (**Effort: L**)
2. **Learn / Blog Teaser Strip** — Add 3 beginner-friendly Vedic astrology explainers (Houses, Nakshatras, Dashas) to capture organic search traffic. (**Effort: M**)
3. **Transparent Pandit Pricing & Language Filters** — When real pandits launch, add language filter pills (`Hindi`, `Gujarati`, `English`) and clear per-minute or free-trial badges. (**Effort: M**)

---

## 6. Opportunities to Stand Out

1. **"Zero-Ads, Glass-Clear Vedic Sanctuary":** Drik Panchang, AstroSage, and Prokerala are cluttered with display ads and popups; Astrotalk is aggressive with popups. Astro can own the **calm, ad-free, editorial Vedic experience** in India.
2. **Interactive Visual Panchang Observatory:** None of the audited Indian competitors render a clean, ad-free **Solar Horizon Panorama** plotting Abhijit, Rahu Kaal, and Godhuli live for the user's exact city. Expanding this into a shareable daily card can drive organic WhatsApp shares.
3. **Plain-Language "No Fear-Mongering" Promise:** Most Indian astrology sites monetize fear (*Dosha*, *Kaal Sarp*, expensive remedies). Astro's `"Explained in Plain Words"` positioning—paired with an explicit **"No fear-based upsells"** badge—is a sharp differentiator for urban Gen-Z/millennial Indians.
4. **Interactive 3D + 2D Birth Chart Bridge:** Co-Star and The Pattern have sleek mobile UIs but zero Vedic depth; AstroSage has Vedic depth but 2005-era UI. Combining **real Lahiri Vedic math** with **tactile 3D/glassy design** bridges both worlds.
5. **NRI & Diaspora Multi-Timezone Precision:** Most Indian sites hardcode IST. Astro's automatic IP timezone + city-true Panchang calculation is a natural wedge for Indian diaspora users in the US, UK, UAE, and Singapore.

---

## 7. Open Questions & Unverified Items

### Open Questions for You
1. **Official Brand Name:** Should the site be **Astro**, **Apkabhaagya**, or **Astro Celestial Studio**? (Currently all three appear across `<title>`, `Navbar`, and `Footer`.)
2. **Monetization Model at Launch:** Will **Talk to a Pandit** be free during beta, paid per minute (`₹/min`), or lead-gen to WhatsApp?
3. **Target Launch Languages:** Do you want Hindi and Gujarati UI translations ready at launch, or English UI + Hindi/Gujarati pandit consultations first?
4. **3D Asset Intent:** Was `/models/astrologer.glb` intentionally removed in favor of `/images/astrologer.webp`, or should the `.glb` file be restored?

### Unverified Items
- **Mobile (`390px`) Competitor Screenshots:** Competitor sites were audited at `1440×900` only; their `390px` mobile layouts are marked `unverified`.
- **Lighthouse Official Score:** Headless Lighthouse CLI was not run; performance observations are based on Playwright `performance.getEntriesByType` (`FCP 1400ms`, `245 KB` dev JS transfer) and Vite production bundle sizes (`dist/`).
- **Subpage Functionality (`/services/*`, `/contact`):** Only the Home page and `/faq` source (`FaqList.tsx`) were inspected; individual calculator pages were not audited.
