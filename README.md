# 🇮🇳 VAAYU (वायु)
### AI-Powered Urban Air Quality & Clean-Air Decision Assistant
> **Tagline:** *"Know the Air. Change the Plan. Breathe Smarter."*

---

## 🌟 Executive Summary

**VAAYU** is an environmental decision-support system built for Indian families and urban citizens navigating severe winter smog and urban air pollution. 

Unlike generic AQI monitors that merely display numbers or generic chatbots that hallucinate health advice, **VAAYU transforms verified environmental data into actionable, personalized, and low-emission daily routines while quantifying the direct environmental and financial impact of every choice.**

### 🏆 The Core Technical Principle
> **“We don’t ask AI to decide what the air quality is. We use verified environmental data and deterministic calculations to establish the facts, then use GenAI to turn those facts into personalized decisions people can actually understand and act on.”**

---

## 🏛️ System Architecture

```text
       [ CPCB / CAAQMS Monitoring Stations ]   [ OpenAQ Global API ]
                         │                                │
                         └─────────────────┬──────────────┘
                                           ▼
                                ┌─────────────────────┐
                                │   Data Ingestion    │
                                │   & Normalization   │
                                └──────────┬──────────┘
                                           │
                                           ▼
                                ┌─────────────────────┐
                                │  Deterministic NAQI │ (Indian CPCB Standards)
                                │     Risk Engine     │ Breakpoints: PM2.5, PM10, NO2, etc.
                                └──────────┬──────────┘
                                           │
                 ┌─────────────────────────┴─────────────────────────┐
                 ▼                                                   ▼
      ┌─────────────────────┐                             ┌─────────────────────┐
      │  Deterministic Clean│                             │ Deterministic Impact│ (ARAI / CPCB / BEE)
      │   Recommendation    │                             │  Calculator Engine  │ CO2 avoided, ₹ saved,
      │       Engine        │                             │                     │ travel time delta
      └──────────┬──────────┘                             └──────────┬──────────┘
                 │                                                   │
                 └─────────────────────────┬─────────────────────────┘
                                           │  (Verified Ground Truth Context)
                                           ▼
                                ┌─────────────────────┐
                                │  GenAI Explanation  │ (Anti-Hallucination Guardrails,
                                │    Layer (VAAYU)    │  Zod Schema Validation,
                                │                     │  Prompt Injection Defense)
                                └──────────┬──────────┘
                                           │
                                           ▼
                                ┌─────────────────────┐
                                │ Accessible Dark-Mode│ (WCAG 2.2 AA Compliant,
                                │ Mobile-First UI     │  Emergency Severe Mode)
                                └─────────────────────┘
```

---

## ⚖️ Deterministic Engine vs. GenAI Responsibility

| Function | Responsible Subsystem | Validation / Method |
| :--- | :--- | :--- |
| **AQI & Sub-index Calculation** | Deterministic Backend | CPCB NAQI standard breakpoint interpolation |
| **Pollutant Concentration Limits** | Deterministic Backend | National Ambient Air Quality Standards (NAAQS) & WHO guidelines |
| **Trip Carbon (CO₂) Emissions** | Deterministic Backend | ARAI vehicle emission factors (g CO₂/km) & BEE grid intensity |
| **Financial Cost Savings (₹)** | Deterministic Backend | Indian Tier-1 fuel tariffs & transit fare slabs |
| **Travel Time Delta** | Deterministic Backend | Urban transit average speeds (km/h) |
| **Severe Smog Triggers** | Deterministic Backend | GRAP Stages I – IV automated thresholds |
| **Contextual Explanation** | GenAI Layer | Ingests verified facts to explain *why* timing matters |
| **Conversational Decision Support** | GenAI Layer | Answers user queries grounded strictly in deterministic numbers |
| **Persona Tone & Adaptability** | GenAI Layer | Personalizes advice for students, families, or delivery workers |

---

## 🚀 Key Features

### 1. Indian NAQI Air Quality Dashboard
- Real-time station telemetry across Indian metros (Delhi Anand Vihar, Mumbai BKC, Bengaluru Silk Board, Kolkata Victoria, Lucknow Lalbagh, Pune, Chennai, Hyderabad).
- Accessible status indicators: **Never relies on color alone** (e.g., `"428 — Severe"` with high-contrast text and ARIA semantics).
- Pollutant breakdown (PM2.5, PM10, NO₂, SO₂, CO, O₃) benchmarked against CPCB 24h standards and WHO limits.

### 2. Personalized Clean-Air Day Planner
- Diurnal routine optimization adapted to winter temperature inversions:
  - **06:00 AM Workout:** Shifted indoors during smog inversion.
  - **08:30 AM Commute:** Metro / shared transit priority.
  - **01:30 PM Ventilation:** Identifies solar thermal dispersion window for brief ventilation.
  - **06:30 PM Return Commute:** Roadside plume avoidance.
  - **09:30 PM Night:** Bedroom filtration protocols.

### 3. Trip Impact & Choice Comparator
- Interactive distance slider (1 km to 50 km) and baseline mode selector.
- Compares Petrol Car vs. Diesel Car vs. Motorcycle vs. Delhi Metro vs. City Bus vs. EV Scooter vs. Active Walking.
- Transparent methodology drawer displaying ARAI emission benchmarks and fuel pricing formulas.

### 4. "Ask VAAYU" Grounded AI Assistant
- Conversational decision assistant with **Prompt Injection Defense** and schema validation.
- **Context Inspector:** Click *"Inspect Grounded Facts"* to see the exact deterministic parameters injected into the prompt.
- Fails safe: If external AI services fail, smoothly falls back to deterministic structured advice.

### 5. Indoor Air Quality & Ventilation Advisor
- Evaluates building infiltration physics (indoor PM2.5 drops to ~22% with true HEPA filtration vs. ~70% without).
- **Scientific Mythbusters:**
  - *Myth:* Houseplants replace an air purifier. (*Fact:* Nature / Cummings & Waring prove plants only remove small VOC amounts in sealed chambers; they cannot filter aerosol PM2.5 smog at domestic ventilation rates).
  - *Myth:* Standard split ACs clean smog. (*Fact:* Only traps coarse lint >100µm; lets toxic PM2.5 pass through).
  - *Myth:* Incense/agarbatti cleanses air. (*Fact:* 1 mosquito coil = 75-100 cigarettes).

### 6. Emergency Severe Smog Mode
- Automatically triggers when AQI ≥ 400 or GRAP Stage IV is in effect.
- Strips gamification clutter and presents emergency directives: certified N95/FFP2 masking, room sealing, and direct links to CPCB & WHO advisories.

### 7. Community Clean-Air Impact
- Privacy-preserving aggregate counter: 14,800+ citizens, 52+ tons CO₂ avoided, ₹42+ Lakhs saved in fuel.
- One-click interactive action pledges ("Chose Delhi Metro", "Switched off engine at red lights").

---

## ⚡ 10 Pre-Configured Demo Scenarios for Judges

Judges can instantly test all edge cases and user personas via the top navigation dropdown:

1. **Good AQI (Coastal / Monsoon):** Panaji Coastal CAAQMS (AQI 38, Green).
2. **Moderate AQI (Bengaluru Spring):** Silk Board CAAQMS (AQI 135, Yellow).
3. **Poor AQI (Mumbai Winter Fog):** Bandra Kurla Complex (AQI 245, Orange).
4. **Very Poor AQI (Lucknow Autumn):** Lalbagh Municipal CAAQMS (AQI 348, Red).
5. **Severe Smog Episode (Delhi Winter):** Anand Vihar CAAQMS (AQI 468, Maroon, GRAP Stage IV).
6. **API Resilience & Failure Mode:** Simulates upstream API timeout; showcases graceful degradation.
7. **Missing Pollutant Resilience:** Handles partial sensors (missing SO₂/CO) without crashing.
8. **User Persona: Multi-Gen Family:** Toddler + elderly parents, no air purifier.
9. **User Persona: Student Commuter:** 10 km college commute, Car vs. Metro impact.
10. **User Persona: Outdoor Delivery Worker:** High road-exposure mitigation protocols.

---

## 🔒 Security & Privacy Implementation

- **HTTP Security Headers (`next.config.ts`):** Enforces `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **Prompt Injection & XSS Defense (`lib/security/sanitizer.ts`):** Detects jailbreak patterns and strips unsafe `<script>`, `<iframe>`, event-handler, and `javascript:` constructs on both user inputs and AI responses.
- **Centralized Zod Environment Validation (`lib/env.ts`):** Safely validates optional server-side API keys (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `OPENAQ_API_KEY`) without exposing secrets to the browser or crashing when keys are omitted.
- **Strict Input Validation (`lib/validation/schemas.ts`):** Zod schemas guard every API route boundary (`/api/air-quality`, `/api/impact/calculate`, `/api/assistant`, `/api/recommendations`, `/api/community`, `/api/location/search`), enforcing `.trim().min(1).max(500)` on assistant queries.
- **Sliding-Window Rate Limiting:** Per-IP sliding-window rate limits across all API routes returning `429 Too Many Requests` with `Retry-After` headers.
- **Privacy by Design:** No individual GPS track or sensitive health diagnoses stored.

---

## ♿ Accessibility (WCAG 2.1 / 2.2 AA Compliance)

- **Semantic HTML & ARIA:** `role="meter"` on the CPCB NAQI radial gauge, `aria-live="polite"` regions on dynamic updates, `aria-expanded` / `aria-controls` on accordions, and `Escape` key + focus management on dialogs.
- **No Color-Alone Status:** Every AQI indicator pairs color with prominent text labels (e.g., `"415 — SEVERE"`).
- **Automated `vitest-axe` Verification:** Zero critical accessibility violations verified across core components (`AQIHero`, `WhatShouldIDoNow`, `TripImpactComparator`, `HouseholdContextBar`, `PollutantDetails`).

---

## 🧪 Testing Strategy & Verification

Run the full verification suite (typecheck, lint, tests with V8 coverage, and production build):

```bash
npm run verify
```

### Verified Test Suites (34 Tests • >92% Line & Statement Coverage):
- `tests/unit/naqi.test.ts`: CPCB breakpoints, `NaN`/negative/`500+` boundaries, dominant pollutant selection.
- `tests/unit/impact.test.ts`: ARAI emission calculations, indoor infiltration physics (`constants/airQualityPhysics.ts`), boundary constraints.
- `tests/unit/recommendations.test.ts`: GRAP Stage IV triggers, vulnerable household rules, 24h timeline.
- `tests/unit/security.test.ts`: Prompt injection detection, XSS stripping, sliding-window rate limiter, `env.ts` & Zod schemas.
- `tests/unit/assistant-and-providers.test.ts`: Grounded AI decision branches, OpenAI fallback, `OpenAQProvider`.
- `tests/unit/hooks.test.tsx`: `useAirQuality` and `useTripImpact` React hook behavior.
- `tests/integration/api-routes.test.ts`: End-to-end API route tests (`400`, `429` + `Retry-After`, `503` simulation, grounded responses).
- `tests/accessibility/components.a11y.test.tsx`: Interactive UI transitions and `vitest-axe` zero-violation checks.

---

## 💻 Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/vaayu.git
   cd vaayu
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables (Optional):**
   Create a `.env.local` file:
   ```env
   OPENAI_API_KEY=your_openai_key_here # Optional: app gracefully falls back to deterministic NLP if omitted
   OPENAQ_API_KEY=your_openaq_key_here # Optional
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

5. **Run production build:**
   ```bash
   npm run build
   ```

---

## 📜 Scientific & Regulatory References
- **CPCB (Central Pollution Control Board):** *National Air Quality Index (NAQI) Breakpoint Specification (2014/2023)*
- **ARAI (Automotive Research Association of India):** *Urban Emission Factors & Fuel Efficiency Database*
- **CAQM (Commission for Air Quality Management):** *Graded Response Action Plan (GRAP) for Delhi-NCR*
- **Nature / Cummings & Waring (2020):** *Potted plants do not improve indoor air quality: a review and analysis of reported VOC removal efficiencies*
- **ASHRAE Standard 52.2 & ISHRAE:** *Method of Testing General Ventilation Air-Cleaning Devices for Removal Efficiency by Particle Size*
