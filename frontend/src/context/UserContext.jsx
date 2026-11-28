import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { userService } from "../services/userService";
import { addressService } from "../services/addressService";
import { orderService } from "../services/orderService";

const UserContext = createContext(null);

const EMPTY_PROFILE = {
  fullName: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  avatar: "",
  tier: "AETHER Member",
  memberSince: new Date().getFullYear(),
  preferences: { newsletter: true, orderAlerts: true, currency: "USD" },
};

export function UserProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshProfile = useCallback(async () => {
    if (!isAuthenticated) {
      setProfile(EMPTY_PROFILE);
      return null;
    }
    const data = await userService.getProfile();
    setProfile(data);
    return data;
  }, [isAuthenticated]);

  const refreshAddresses = useCallback(async () => {
    if (!isAuthenticated) {
      setAddresses([]);
      return [];
    }
    const data = await addressService.list();
    setAddresses(data);
    return data;
  }, [isAuthenticated]);

  const refreshOrders = useCallback(async () => {
    if (!isAuthenticated) {
      setOrders([]);
      return [];
    }
    const { items } = await orderService.myOrders({ limit: 50 });
    setOrders(items);
    return items;
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setProfile(EMPTY_PROFILE);
      setAddresses([]);
      setOrders([]);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    Promise.allSettled([refreshProfile(), refreshAddresses(), refreshOrders()]).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, refreshProfile, refreshAddresses, refreshOrders]);

  const updateProfile = useCallback(async (updates) => {
    const data = await userService.updateProfile(updates);
    setProfile(data);
    return data;
  }, []);

  const addOrder = useCallback((order) => {
    setOrders((previous) => [order, ...previous]);
  }, []);

  const value = useMemo(
    () => ({
      profile,
      addresses,
      orders,
      draftOrders: orders,
      loading,
      updateProfile,
      refreshProfile,
      refreshAddresses,
      refreshOrders,
      addOrder,
    }),
    [
      profile,
      addresses,
      orders,
      loading,
      updateProfile,
      refreshProfile,
      refreshAddresses,
      refreshOrders,
      addOrder,
    ]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used inside UserProvider");
  }
  return context;
}
