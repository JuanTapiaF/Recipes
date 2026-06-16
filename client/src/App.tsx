import { Route, Routes } from "react-router-dom";
import { Header } from "@/components/Header";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { OfflineToast } from "@/components/OfflineToast";
import { Toaster } from "@/components/ui/sonner";
import { Home } from "@/pages/Home";
import { Details } from "@/pages/Details";
import { Favorites } from "@/pages/Favorites";

export function App() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      <Header />

      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/meal/:id" element={<Details />} />
          <Route path="/favorites" element={<Favorites />} />
        </Routes>
      </ErrorBoundary>

      <OfflineToast />
      <Toaster />
    </>
  );
}
