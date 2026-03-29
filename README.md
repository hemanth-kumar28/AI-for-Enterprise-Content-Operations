# AgentFlow: Command the Narrative

An astonishing, high-intensity UI prototype built to orchestrate an AI-powered multi-agent content automation system. The architecture is driven by an Express / Node.js backend acting as the pipeline controller and a completely bespoke React (Vite) frontend utilizing a "Controlled Boldness" design philosophy.

## Design Concept: "Controlled Boldness"
AgentFlow distances itself from standard minimal templates and generic SaaS visuals, taking inspiration from aerospace control rooms and high-end editorial publications. 
- **Deep Void Backgrounds**: Infinite depth using `#08080A`.
- **Electric Vermillion**: Strategic high-energy accents (`#FF4500`).
- **Mathematical Layout**: Entirely built using 1.618 golden ratios for typography and a strict, asymmetrical 12-column grid system.
- **The "Laser Stripe"**: Active micro-agent highlights.

## Features
- **Multi-Agent Orchestration**: Sequentially progresses text input through (1) Content Generation, (2) Compliance, (3) Brand Voice, (4) Localization, (5) Formatting, and (6) Analytics Simulation.
- **Strict Human Oversight**: Features a physical-feeling mechanical toggle that, when enabled, halts the pipeline via API calls and awaits manual authorization (Interception modal) for each agent step.
- **Astonishing Results Dashboard**: Dynamically renders real-time execution logs onto an editorial masonry UI layout, tracking analytics, compliance status, and platform-specific generated content cards (LinkedIn, Twitter, and Newsletter).

## Tech Stack
* **Frontend**: React via Vite + Custom Vanilla CSS (Overriding default styles completely)
* **Backend**: Node.js & Express
* **Database**: Lightweight JSON persistence (`store.json`) 

## Getting Started

### 1. Start the Backend
```bash
cd backend
npm install
node index.js
```
The backend API and state engine will begin listening on `http://localhost:3001`.

### 2. Start the Frontend 
```bash
cd frontend
npm install
npm run dev
```
The application will be accessible via `http://localhost:5173`.

---
*Created as part of a high-end Multi-Agent Architecture prototype.*
