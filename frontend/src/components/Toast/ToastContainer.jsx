import { AnimatePresence, motion } from "framer-motion";
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from "react-icons/fi";
import { useToast } from "../../context/ToastContext";

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 140,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        maxWidth: "340px",
        width: "calc(100% - 48px)",
        pointerEvents: "none",
      }}
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            style={{
              pointerEvents: "auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              padding: "13px 16px",
              borderRadius: "8px",
              background: "#151C2B",
              border: "1px solid rgba(67, 133, 255, 0.35)",
              boxShadow: "0 18px 40px -12px rgba(0, 0, 0, 0.8)",
              color: "#FFFFFF",
              fontSize: "0.86rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {toast.type === "success" ? (
                <FiCheckCircle size={17} color="#10B981" />
              ) : toast.type === "error" ? (
                <FiAlertCircle size={17} color="#EF4444" />
              ) : (
                <FiInfo size={17} color="#4385FF" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Close notification"
              style={{ color: "#9CA8BC", display: "inline-flex" }}
            >
              <FiX size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
