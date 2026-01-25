# Medical Report Insights – Client

Frontend for a medical report insights platform where users can upload lab reports and view AI-generated trends and insights.

This is an **MVP / portfolio project** focused on system design, API integration, and real-world frontend patterns — not a production healthcare product.

---

## ✨ Features

- **User Authentication**: Secure login and signup flows.
- **Report Management**: Upload lab reports (PDF/Image) and view processed results.
- **AI-Powered Insights**: Detailed analysis and trends generated from your medical data.
- **Glassmorphic UI**: Premium, modern dashboard design with full dark mode support.
- **Responsive Design**: Optimized for mobile, tablet, and desktop viewing.

---

## 🛠 Tech Stack

- **React** (with TypeScript)
- **Vite** for blazing fast development and builds.
- **React Query (TanStack Query)** for robust server-state management.
- **Axios** for API communication.
- **React Router** for clean, declarative routing.
- **SCSS** with CSS variables for a flexible design system.
- **Sentry** for real-time error tracking and monitoring.

---

## 📂 Project Structure

```text
client/
├── src/
│   ├── api/            # Axios client and API definitions
│   ├── components/     # Reusable UI components (Navbar, Footer, etc.)
│   ├── hooks/          # Custom React hooks
│   ├── layouts/        # Page layout wrappers
│   ├── pages/          # Full page components
│   ├── utils/          # Helper functions and formatting utilities
│   └── main.tsx        # App entry point
├── public/             # Static assets
└── package.json
```

---

## ⚙️ Environment Variables

Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SENTRY_DSN=your_sentry_dsn
```

---

## 🚀 Getting Started (Local)

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

The app will be available at `http://localhost:5173`.

---

## 🔗 API Dependency

This client requires the **MedInsight Backend** to be running.
By default, it expects the API at `http://localhost:5000/api/v1` unless configured otherwise in `.env`.

---

## 🧠 Design Decisions

- **React Query**: Chosen over Redux to simplify API caching, synchronization, and automated refetching.
- **Glassmorphism**: Implemented for a modern, high-end aesthetic that differentiates the UI from standard medical apps.
- **Strict TypeScript**: Used across the codebase to ensure data integrity between the API and the UI components.
- **Global Design System**: Utilized CSS variables for consistent spacing, colors, and themes (Light/Dark).

---

## ⚠️ Known Limitations (MVP)

- **UI Polish**: While aesthetically pleasing, some micro-interactions are still being refined.
- **Accessibility**: Initial focus was on visual and functional parity; a full ARIA audit is planned for the next phase.
- **Offline Support**: Currently requires a persistent connection to view and sync report data.

---

## 🧪 Not a Medical Product

This project is built for **educational and portfolio purposes**.

- ❌ Not a certified medical system.
- ❌ Not intended for real medical diagnosis or treatment.
- ✅ Demonstrates full-stack engineering and modern frontend patterns.

---

## 👤 Developer

**Built by Sujal Shekhar**

- [LinkedIn](https://www.linkedin.com/in/sujalshekhar/)
- [GitHub](https://github.com/sujalshekhar)
