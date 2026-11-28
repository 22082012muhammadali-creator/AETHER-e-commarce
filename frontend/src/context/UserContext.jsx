import { createContext, useCallback, useContext } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

const UserContext = createContext(null);

const DEFAULT_PROFILE = {
  fullName: "Amirbek Karimov",
  email: "amirbek.karimov@aether.studio",
  phone: "+998 90 123 45 67",
  address: "Tashkent, Amir Temur Avenue 108",
  tier: "AETHER Atelier Member",
  memberSince: "2025",
  preferences: {
    newsletter: true,
    orderAlerts: true,
    currency: "USD",
  },
};

export function UserProvider({ children }) {
  const [profile, setProfile] = useLocalStorage(
    "aether_profile_v1",
    DEFAULT_PROFILE
  );
  const [draftOrders, setDraftOrders] = useLocalStorage(
    "aether_draft_orders_v1",
    []
  );

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => ({ ...prev, ...updates }));
    },
    [setProfile]
  );

  const addDraftOrder = useCallback(
    (orderPreview) => {
      setDraftOrders((prev) => [orderPreview, ...prev]);
    },
    [setDraftOrders]
  );

  return (
    <UserContext.Provider
      value={{
        profile,
        draftOrders,
        updateProfile,
        addDraftOrder,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used inside UserProvider");
  }
  return ctx;
}
