# MedInsight – Backend Server

This repository contains the backend server for MedInsight.  
The backend handles medical report ingestion, background insight generation, and persistence of report and insight data.

The focus of this project is backend system design and workflow handling rather than UI or model training.

---

## Problem Statement

Medical lab reports are usually shared as PDFs and contain clinical terms that are difficult for non-medical users to understand. Uploading such reports directly to an LLM can provide a one-time explanation, but it does not support structured storage, retries, or tracking results over time.

This backend is built to handle the full lifecycle of a lab report: ingestion, parsing, insight generation, review, and controlled regeneration. The goal is to make report analysis repeatable, trackable, and resilient instead of relying on a single prompt-response interaction.

---

## High-Level System Flow

1. A user uploads a lab report (PDF or image).
2. The server validates the request and stores report metadata.
3. OCR is used to extract text when required.
4. Parsed test results are stored in a structured format.
5. Insight generation is triggered asynchronously in the background.
6. Each insight is tracked independently with its own status.
7. The user reviews the generated insights.
8. Failed insights can be regenerated **only after the report is reviewed**.
9. The final lab report status is resolved based on individual insight outcomes.

---

## Asynchronous Processing Model

Insight generation is intentionally handled outside the request-response cycle.

- Upload and parsing are handled synchronously.
- AI-based insight generation runs in the background.
- The API returns immediately after triggering background work.
- Users are not blocked while insights are being processed.

Each insight is processed independently, which allows partial failures without blocking the entire report. Regeneration is restricted to reviewed reports to avoid repeated or uncontrolled background execution.

---

## Data and Insight Model (Conceptual)

- **Lab Report**  
  Represents a single uploaded medical report.

- **Test Result**  
  Structured representation of an individual lab test extracted from the report.

- **Insight**  
  Generated explanation or summary. Insights can be:
  - Per-test insights
  - Overall report-level insights

Each insight has its own status (`PENDING`, `COMPLETED`, `FAILED`).  
The final lab report status is derived from the combination of insight statuses.

---

## Editing and Validation Constraints

In v1, only test values are editable by the user.

Units and reference ranges are intentionally locked. Allowing edits without proper unit normalization, test categorization, and range validation can lead to incorrect interpretations and non-deterministic status logic. These fields are planned for later versions once validation rules are in place.

This constraint is a correctness and safety decision.

---

## Rate Limiting and Abuse Protection

To prevent automated or abusive usage, basic rate limiting is implemented:

- Each user is limited to **3 uploads** within a short time window.
- Redis is used as a cache layer to track upload counts.
- This helps prevent bot abuse and excessive background processing.

The current implementation is intentionally simple and will be extended in future versions.

---

## Error Handling and Failure Scenarios

The system is designed to handle partial and expected failures:

- OCR failures result in parsing errors for the report.
- Parsing issues may lead to incomplete test extraction.
- LLM failures affect only the specific insight being generated.
- Failed insights do not block successful ones.
- Regeneration is allowed only after explicit user review.

Errors in background jobs are caught and logged to avoid crashing the application process.

---

## Key Engineering Decisions and Tradeoffs

- **Async without a queue (v1)**  
  Background tasks are triggered using fire-and-forget async calls. A dedicated job queue is planned for v2.

- **MongoDB**  
  Chosen for flexible schema handling during early iterations of parsing and insight generation.

- **Partial typing**  
  Strong typing is used for core flows, while some peripheral areas remain loosely typed to keep iteration fast.

- **No automated tests in v1**  
  Testing was deferred to prioritize building and validating the end-to-end system behavior.

---

## Testing Strategy

There are currently **no automated tests** in v1.

Testing is planned for future iterations and will focus on:

- Deterministic business logic (status resolution, validation)
- Integration testing for the upload → insight pipeline
- Mocked LLM responses for repeatable test runs

---

## Project Structure

```text
src/
├── config/        # App configuration & environment variables
├── constants/     # Global constants and thresholds
├── controllers/   # Request handling and response logic
├── llm/           # LLM integration (OpenAI, LangChain)
├── middlewares/   # Express middlewares (Auth, Rate limiting)
├── models/        # MongoDB schemas and models
├── repositories/  # Data access layer (Mongoose queries)
├── routes/        # API route definitions
├── services/      # Core business logic
├── types/         # TypeScript interfaces and enums
├── utils/         # Helper functions (OCR, parsing, status resolution)
├── validations/   # Request validation schemas (Zod)
└── index.ts       # Server entry point
```

---

## Local Setup

### Requirements

- Node.js
- MongoDB
- Redis (used for rate limiting)

### Environment Variables

Create a `.env` file in the root of the backend project:

```env
PORT=5000
MONGODB_URI=<mongo_connection_string>
JWT_SECRET=<jwt_secret>
JWT_EXPIRATION=1h
SALT_ROUNDS=10
OPENAI_API_KEY=<openai_key>
REDIS_URL=<redis_connection_string>
GOOGLE_APPLICATION_CREDENTIALS=<optional_path_to_json>
```

### Setup Commands

```bash
npm install
npm run dev
```

---

## Known Limitations (v1)

- No background job queue (Redis/BullMQ).
- No real-time progress updates.
- No automated tests.
- No clinical validation of insights.
- No production-grade observability or metrics.

---

## Planned Improvements (v2)

- Job queue with retries and backoff.
- Stronger unit normalization and reference range validation.
- Improved typing consistency across services.
- Integration and regression tests.
- Metrics and basic tracing.

---

## Disclaimer

This project is for educational and experimental purposes only and does not provide medical advice.
