import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import { Login } from "./pages/Login";
import { Home } from "./pages/Home";

function Protected({ children }: { children: React.ReactNode }) {
  const { authed } = useAuth();
  if (authed === null) return null;
  return authed ? children : <Navigate to="/login" replace />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Protected><Home /></Protected>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
