import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import { wishlistService } from "../services/wishlistService";
import { getErrorMessage } from "../services/api";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [guestIds, setGuestIds] = useLocalStorage("aether_favorites_v1", []);
  const [remoteProducts, setRemoteProducts] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const guestIdsRef = useRef(guestIds);
  const previousAuth = useRef(null);

  useEffect(() => {
    guestIdsRef.current = guestIds;
  }, [guestIds]);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setRemoteProducts([]);
      return [];
    }
    setIsSyncing(true);
    try {
      const data = await wishlistService.get();
      setRemoteProducts(data.products || []);
      return data.products || [];
    } catch (error) {
      if (error.status !== 401) showToast(getErrorMessage(error), "error");
      return [];
    } finally {
      setIsSyncing(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    const hydrate = async () => {
      const becameAuthenticated = isAuthenticated && previousAuth.current !== true;
      if (becameAuthenticated && guestIdsRef.current.length) {
        setIsSyncing(true);
        for (const id of guestIdsRef.current) {
          try {
            await wishlistService.add(id);
          } catch (error) {
            void error;
          }
        }
        setGuestIds([]);
      }
      await refresh();
      previousAuth.current = isAuthenticated;
    };
    hydrate();
  }, [isAuthenticated, refresh, setGuestIds]);

  const favoriteIds = useMemo(
    () =>
      isAuthenticated
        ? remoteProducts.map((product) => product.id)
        : guestIds,
    [isAuthenticated, remoteProducts, guestIds]
  );

  const isFavorite = useCallback(
    (id) => favoriteIds.some((entry) => String(entry) === String(id)),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (id) => {
      if (!isAuthenticated) {
        setGuestIds((previous) =>
          previous.includes(id)
            ? previous.filter((item) => item !== id)
            : [...previous, id]
        );
        return;
      }
      try {
        if (isFavorite(id)) {
          await wishlistService.remove(id);
        } else {
          await wishlistService.add(id);
        }
        await refresh();
      } catch (error) {
        showToast(getErrorMessage(error), "error");
      }
    },
    [isAuthenticated, setGuestIds, isFavorite, refresh, showToast]
  );

  const clearFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setGuestIds([]);
      return;
    }
    try {
      await wishlistService.clear();
      await refresh();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  }, [isAuthenticated, setGuestIds, refresh, showToast]);

  const value = useMemo(
    () => ({
      favoriteIds,
      favoriteProducts: remoteProducts,
      favoriteCount: favoriteIds.length,
      isSyncing,
      toggleFavorite,
      isFavorite,
      clearFavorites,
      refreshFavorites: refresh,
    }),
    [
      favoriteIds,
      remoteProducts,
      isSyncing,
      toggleFavorite,
      isFavorite,
      clearFavorites,
      refresh,
    ]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used inside FavoritesProvider");
  }
  return context;
}
