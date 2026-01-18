# AI Medical Assistant - Backend Server 🩺

Welcome to the backend server for the **AI Medical Assistant**. This server handles the heavy lifting: processing lab reports, extracting data from images using OCR, and generating smart medical insights using AI.

## 🚀 What this Server Does

This server is built with **Node.js** and **TypeScript**. Here are its main jobs:

1.  **OCR Data Extraction**: When you upload a lab report or prescription image, the server uses Google Cloud Vision or Tesseract to "read" the text.
2.  **Smart Parsing**: It takes the raw text and turns it into structured data (like test names, values, and units).
3.  **Medical Insights**: Using **OpenAI (GPT-4o)** and **LangChain**, it analyzes your results to give you easy-to-understand explanations and trends.
4.  **LOINC Mapping**: It automatically maps your lab tests to standard medical codes (LOINC) to ensure accuracy.
5.  **Secure Storage**: It saves everything securely in **MongoDB** so you can track your health over time.

---

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose)
- **AI/LLM**: OpenAI GPT-4o-mini & LangChain
- **OCR**: Google Cloud Vision & Tesseract.js
- **Validation**: Zod (for data safety)

---

## 📂 Project Structure

Here's a quick look at how the code is organized:

- `src/index.ts`: The entry point of the application.
- `src/routes/`: Defines the API endpoints (e.g., `/users`, `/labreports`).
- `src/controllers/`: Contains the logic for handling requests and sending responses.
- `src/services/`: The "brain" of the app where the core business logic lives.
- `src/llm/`: Logic specifically for interacting with AI models and parsing reports.
- `src/models/`: Database schemas for MongoDB.
- `src/repositories/`: Handles direct database interactions.
- `src/utils/`: Helper functions (OCR, LOINC mapping, calculations).

---

## ⚙️ Getting Started

### 1. Prerequisites

Make sure you have **Node.js** and **npm** installed. You also need a **MongoDB** instance running.

### 2. Environment Variables

Create a `.env` file in the `server` directory and add your keys:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
OPENAI_API_KEY=your_openai_key
GOOGLE_APPLICATION_CREDENTIALS=path_to_your_google_cloud_json (optional)
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

The server will start on `http://localhost:5000`.

---

## 📡 API Endpoints Summary

| Feature           | Endpoint Base           | Description                     |
| :---------------- | :---------------------- | :------------------------------ |
| **Users**         | `/api/v1/users`         | Login, Signup, Profile          |
| **Lab Reports**   | `/api/v1/labreports`    | Uploading and managing reports  |
| **Insights**      | `/api/v1/insights`      | Generating AI health insights   |
| **Prescriptions** | `/api/v1/prescriptions` | Handling doctor prescriptions   |
| **Dashboard**     | `/api/v1/dashboard`     | Summary statistics for the user |

---

## ✅ Important Notes

- **LOINC Data**: The server expects a `data/Loinc.csv` file to map lab results to standard codes.
- **OCR Quality**: For best results, use clear, well-lit images of your medical documents.
