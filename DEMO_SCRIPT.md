# 🎙️ VAAYU — 3-Minute Hackathon Demo Script

This script guides Master Yash through a structured, high-impact 3-minute presentation for hackathon judges.

---

## ⏱️ Timeline & Flow Overview

| Timestamp | Phase | Screen Action | Talking Point / Judge Highlight |
| :--- | :--- | :--- | :--- |
| **00:00 – 00:30** | The Hook & Problem | Open Landing / Dashboard on **Delhi** | *"Every winter, North India chokes in severe smog. Existing apps just show a red number. VAAYU answers: 'What should I do right now, and what difference does my choice make?'"* |
| **00:30 – 01:00** | Ground Truth Principle | Show **Hero AQI Gauge** & CPCB Breakdown | *"We do NOT ask AI to guess air quality. Factual CPCB NAQI and ARAI formulas establish the truth. GenAI turns those facts into decisions."* |
| **01:00 – 01:30** | Personalization & Plan | Open **Clean-Air Day Plan** (Click Persona: *Student*) | Show timeline: 6 AM workout shifted indoors; 8:30 AM commute shifting from car to Metro; 1:30 PM solar thermal ventilation window. |
| **01:30 – 02:00** | Grounded GenAI | Open **Ask VAAYU** → Click *"I need to travel 10 km at 9 AM"* | Click **"Inspect Grounded Facts"** to show judges the deterministic JSON context injected into the prompt. Show the calculated CO₂ and ₹ savings. |
| **02:00 – 02:30** | Deterministic Impact | Open **Compare Commutes** → Adjust distance slider | Show Petrol Car vs. Delhi Metro vs. Bus: exact kg CO₂ avoided, fuel saved in ₹, and exposure safety rating with ARAI methodology. |
| **02:30 – 02:45** | Indoor Science | Open **Indoor Advisor** | Show building infiltration physics and the **Mythbusters** section (Houseplants vs. true HEPA filtration; split AC myths). |
| **02:45 – 03:00** | Crisis Mode & Edge Cases | Top Dropdown → Select **"5. Severe Smog Episode"** | Show how the interface switches to high-contrast emergency mode with GRAP-IV links, followed by switching to **"6. API Resilience"** to prove zero-crash reliability. |

---

## 🎯 Key Sentences to Say to Judges

### The Vision Line
> *"VAAYU is not an AQI dashboard, and it's not a generic chatbot wrapper. It is an environmental decision-support system that converts real-time data into quantified, low-emission daily routines."*

### The Technical Line
> *"The LLM is completely forbidden from inventing numbers. All calculations—from CPCB pollutant breakpoint indexing to ARAI vehicle emission factors—are deterministic and covered by automated unit tests."*

### The Impact Line
> *"When 10,000 citizens shift from solo cars to the Delhi Metro during severe smog, we avoid 14 tons of direct carbon emissions and save millions of respiratory hospitalizations."*
