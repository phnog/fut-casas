import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/components.css";
import { ApiError } from "./api";
import { AuthProvider, useAuth } from "./auth";
import { ApiWakeLoader } from "./components/ApiWakeLoader";
import { Login } from "./pages/Login";
import { Locations } from "./pages/Locations";
import { Matchdays } from "./pages/Matchdays";
import { MatchdayDetail } from "./pages/MatchdayDetail";
import { NewLocation } from "./pages/NewLocation";
import { NewMatchday } from "./pages/NewMatchday";
import { NewPlayer } from "./pages/NewPlayer";
import { PlayerDetail } from "./pages/PlayerDetail";
import { Players } from "./pages/Players";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, err) => !(err instanceof ApiError && err.status === 401) && count < 2,
      refetchOnWindowFocus: false,
    },
  },
});

function Protected({ children }: { children: React.ReactNode }) {
  const { authed } = useAuth();
  if (authed === null) return <ApiWakeLoader />;
  return authed ? children : <Navigate to="/login" replace />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Protected><Matchdays /></Protected>} />
            <Route path="/jogadores" element={<Protected><Players /></Protected>} />
            <Route path="/jogadores/novo" element={<Protected><NewPlayer /></Protected>} />
            <Route path="/jogadores/:id" element={<Protected><PlayerDetail /></Protected>} />
            <Route path="/locais" element={<Protected><Locations /></Protected>} />
            <Route path="/locais/novo" element={<Protected><NewLocation /></Protected>} />
            <Route path="/peladas/nova" element={<Protected><NewMatchday /></Protected>} />
            <Route path="/peladas/:id" element={<Protected><MatchdayDetail /></Protected>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
