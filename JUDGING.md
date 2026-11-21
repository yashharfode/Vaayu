# 🏆 VAAYU — Hackathon Judging Criteria Matrix

| # | Judging Criterion | How VAAYU Excels | Code / Component Reference |
| :---: | :--- | :--- | :--- |
| **1** | **Problem Statement Alignment** | Specifically built for Indian winter smog navigation; offers low-emission routines, indoor hacks, and quantified environmental impact. | `lib/recommendations/engine.ts`, `lib/indoor/advisor.ts` |
| **2** | **Code Quality** | Strict TypeScript, dependency inversion pattern (`AirQualityProvider`), modular micro-services, zero business logic in UI views. | `lib/air-quality/`, `lib/impact/calculator.ts` |
| **3** | **Security** | Prompt injection defense regex, strict Zod schemas for all APIs, sliding window rate-limiting, zero API key exposure to browser. | `lib/security/sanitizer.ts`, `lib/validation/schemas.ts` |
| **4** | **Efficiency & Performance** | Next.js Turbopack, static page generation, deterministic fast calculations, zero redundant LLM API calls, lightweight payload. | `app/api/`, `lib/air-quality/providers/` |
| **5** | **Testing** | 15 Vitest unit & integration tests covering CPCB breakpoints, ARAI emissions math, security injection attempts, and API routes. | `tests/unit/`, `tests/integration/` |
| **6** | **Accessibility (WCAG 2.2 AA)** | Visible focus rings, ARIA live regions, semantic headings, and mandatory text descriptions accompanying every color status (`"287 — Poor"`). | `components/aqi/AQIGauge.tsx`, `components/ui/` |
| **7** | **Real-World Usefulness** | Solves practical everyday Indian dilemmas: when to open windows, whether to take Metro vs car, how to protect kids, and debunking houseplant myths. | `components/planner/DayPlannerTimeline.tsx`, `components/indoor/IndoorAirSection.tsx` |
| **8** | **GenAI Implementation** | Anti-hallucination architecture: deterministic factual backend feeds verified context to GenAI; output parsed against strict Zod schema with instant fallback. | `lib/ai/assistant.ts`, `components/assistant/AssistantChat.tsx` |
| **9** | **Technical Innovation** | Infiltration physics modeling, diurnal boundary layer ventilation timing, and "Inspect Grounded Facts" developer tool built into chat. | `lib/indoor/advisor.ts`, `components/assistant/AssistantChat.tsx` |
| **10** | **User Experience** | Modern atmospheric climate-tech aesthetic, dark mode, one-handed mobile navigation bar, and 10 interactive judge demo scenarios. | `app/page.tsx`, `components/navigation/` |
