import React, { Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.scss";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Loader from "./components/Loader";
const ReportListPage = React.lazy(() => import("./pages/ReportList"));
const ReportDetailsPage = React.lazy(() => import("./pages/ReportDetails"));
import AppLayout from "./layouts/AppLayout";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* App layout */}
        <Route element={<AppLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="upload" element={<Upload />} />
          <Route
            path="reports"
            element={
              <Suspense fallback={<div style={{ padding: '2rem' }}><Loader message="Loading reports…" /></div>}>
                <ReportListPage />
              </Suspense>
            }
          />
          <Route
            path="report/:id"
            element={
              <Suspense fallback={<div style={{ padding: '2rem' }}><Loader message="Loading report…" /></div>}>
                <ReportDetailsPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
