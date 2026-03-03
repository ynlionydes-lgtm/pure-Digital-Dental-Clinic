<!-- 
  SYSTEM: PURE DIGITAL CLINIC - AI DENTAL SAAS
  AUTHOR: YOUSSEF HASAN
  STATUS: PRODUCTION READY
-->

<div align="center">

<!-- PROJECT HEADER -->
<img src="https://capsule-render.vercel.app/api?type=cylinder&color=0:0D1117,50:00C4C4,100:EA4B71&height=180&section=header&text=PURE%20DIGITAL%20CLINIC&fontSize=45&fontAlignY=40&fontColor=FFFFFF&desc=Autonomous%20AI%20Dental%20SaaS%20%7C%20Voice-to-Booking%20Pipeline&descSize=18&descAlignY=65&descColor=C9D1D9&animation=twinkling" width="100%" />

<br/>

<!-- STATUS BADGES -->
<img src="https://img.shields.io/badge/STATUS-PRODUCTION_LIVE-00C4C4?style=for-the-badge&labelColor=0D1117" alt="Status" />
<img src="https://img.shields.io/badge/VERSION-v2.0_APEX-EA4B71?style=for-the-badge&labelColor=0D1117" alt="Version" />
<img src="https://img.shields.io/badge/LICENSE-PROPRIETARY-1C3C3C?style=for-the-badge&labelColor=0D1117" alt="License" />

<br/><br/>

> **Most clinics lose 40% of revenue to missed calls and booking friction.** <br>
> *Pure Digital Clinic* is an end-to-end AI SaaS that eliminates the front desk. Patients speak in natural Egyptian Arabic; the AI understands intent, enforces Stripe deposits, confirms via Google Calendar, and updates the clinic's admin dashboard. **Zero staff required.**

</div>

<br/>
<img src="https://capsule-render.vercel.app/api?type=rect&color=0:0D1117,50:00C4C4,100:EA4B71&height=2" width="100%"/>
<br/>

## 🎯 The Business Impact

* **100% Autonomous Booking:** No human intervention needed from inquiry to confirmed appointment.
* **Zero Missed Appointments:** Integrated Stripe payment links ensure a non-refundable deposit is secured *before* blocking calendar time.
* **Bilingual Multimodal Intake:** Processes both Voice Notes and Text in Egyptian Arabic (Native) and English.
* **Zero Hallucination:** Powered by a Pinecone RAG database ensuring pricing and medical services are stated with 100% factual accuracy.

<br/>
<img src="https://capsule-render.vercel.app/api?type=rect&color=0:0D1117,50:00C4C4,100:EA4B71&height=2" width="100%"/>
<br/>

## 🧠 System Architecture (n8n Orchestration)

The core logic is orchestrated via **n8n**, connecting a Next.js frontend with multiple LLMs and third-party APIs.

```yaml
# ─── THE AUTONOMOUS PIPELINE ─────────────────────────────────────────[1] INGESTION LAYER
    ↳ Webhook Receiver (Frontend Widget)
    ↳ Custom JS Classifier (Detects Audio vs. Text via 5-layer MIME checks)

[2] MULTIMODAL PROCESSING
    ├─ If Audio: Base64 Decode → Gemini 2.5 Flash STT → Context Merge
    └─ If Text:  Direct Context Merge

[3] COGNITIVE ENGINE (Dr. Samir AI)
    ↳ Primary LLM: Google Gemini
    ↳ Fallback LLM: Qwen3-Max (High-availability safety net)
    ↳ Memory: Buffer Window (Maintains persistent session states)
    ↳ Tool Execution:
        ├─ Pinecone Vector DB (RAG for Clinic Knowledge)
        ├─ Stripe API (Generate Payment Links & Verify Webhooks)
        └─ Google Calendar API (Check availability, Create/Cancel Events)

[4] SYNTHESIS & DELIVERY
    ↳ Switch Node (Matches output to original input modality)
        ├─ Audio Path: Deepgram TTS (aura-2-mars-en) → Send Voice
        └─ Text Path:  JSON Formatter → Send Text
