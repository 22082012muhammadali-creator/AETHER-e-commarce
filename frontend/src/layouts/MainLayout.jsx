import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import SearchOverlay from "../components/Search/SearchOverlay";
import CartDrawer from "../components/Cart/CartDrawer";
import ScrollProgress from "../components/ScrollProgress/ScrollProgress";
import ToastContainer from "../components/Toast/ToastContainer";
import CustomCursor from "../components/CustomCursor/CustomCursor";
import { useReducedMotion } from "../hooks/useReducedMotion";

export default function MainLayout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  }, [location.pathname, prefersReduced]);

  useEffect(() => {
    const onShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--bg-primary)",
      }}
    >
      <ScrollProgress />
      <CustomCursor />
      <Header onOpenSearch={() => setSearchOpen(true)} />

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? false : { opacity: 0, y: -8 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          style={{ flex: 1 }}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>

      <Footer />
      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer />
      <ToastContainer />
    </div>
  );
}
