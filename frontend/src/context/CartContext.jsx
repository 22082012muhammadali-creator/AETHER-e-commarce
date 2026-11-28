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
import { cartService } from "../services/cartService";
import { getErrorMessage } from "../services/api";

const CartContext = createContext(null);

const localSummary = (items) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = subtotal === 0 || subtotal >= 250 ? 0 : 18;
  return { totalItems, subtotal, shipping, total: subtotal + shipping };
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [guestItems, setGuestItems] = useLocalStorage("aether_cart_v1", []);
  const [remoteCart, setRemoteCart] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const guestItemsRef = useRef(guestItems);
  const previousAuth = useRef(null);
  const addedTimer = useRef(null);

  useEffect(() => {
    guestItemsRef.current = guestItems;
  }, [guestItems]);

  useEffect(
    () => () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    },
    []
  );

  const markAdded = useCallback((id) => {
    setJustAddedId(id);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAddedId(null), 900);
  }, []);

  const syncCart = useCallback(async () => {
    if (!isAuthenticated) {
      setRemoteCart(null);
      return;
    }
    setIsSyncing(true);
    try {
      setRemoteCart(await cartService.get());
    } catch (error) {
      if (error.status !== 401) showToast(getErrorMessage(error), "error");
    } finally {
      setIsSyncing(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    const hydrate = async () => {
      const becameAuthenticated = isAuthenticated && previousAuth.current !== true;
      if (becameAuthenticated && guestItemsRef.current.length) {
        setIsSyncing(true);
        try {
          setRemoteCart(
            await cartService.merge(
              guestItemsRef.current.map((item) => ({
                productId: item.id || item.sku,
                quantity: item.quantity,
              }))
            )
          );
          setGuestItems([]);
        } catch (error) {
          showToast(getErrorMessage(error), "error");
          await syncCart();
        } finally {
          setIsSyncing(false);
        }
      } else {
        await syncCart();
      }
      previousAuth.current = isAuthenticated;
    };
    hydrate();
  }, [isAuthenticated, syncCart, setGuestItems, showToast]);

  const items = isAuthenticated ? remoteCart?.items || [] : guestItems;
  const summary = isAuthenticated && remoteCart
    ? {
        totalItems: remoteCart.totalItems,
        subtotal: remoteCart.subtotal,
        shipping: remoteCart.shipping,
        total: remoteCart.total,
      }
    : localSummary(guestItems);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      const productId = product.id || product.sku;
      if (!isAuthenticated) {
        setGuestItems((previous) => {
          const existing = previous.find((item) => item.id === productId);
          const maxStock = product.stock || 99;
          if (existing) {
            return previous.map((item) =>
              item.id === productId
                ? {
                    ...item,
                    quantity: Math.min(item.quantity + quantity, maxStock),
                  }
                : item
            );
          }
          return [
            ...previous,
            {
              id: productId,
              name: product.name,
              price: product.price,
              previousPrice: product.previousPrice || null,
              image: product.image,
              category: product.category,
              stock: maxStock,
              quantity: Math.min(quantity, maxStock),
            },
          ];
        });
        markAdded(productId);
        return;
      }

      try {
        setRemoteCart(await cartService.add(productId, quantity));
        markAdded(productId);
      } catch (error) {
        showToast(getErrorMessage(error), "error");
      }
    },
    [isAuthenticated, setGuestItems, markAdded, showToast]
  );

  const removeFromCart = useCallback(
    async (id) => {
      if (!isAuthenticated) {
        setGuestItems((previous) => previous.filter((item) => item.id !== id));
        return;
      }
      try {
        setRemoteCart(await cartService.remove(id));
      } catch (error) {
        showToast(getErrorMessage(error), "error");
      }
    },
    [isAuthenticated, setGuestItems, showToast]
  );

  const updateQuantity = useCallback(
    async (id, nextQuantity) => {
      if (!isAuthenticated) {
        setGuestItems((previous) => {
          if (nextQuantity <= 0) {
            return previous.filter((item) => item.id !== id);
          }
          return previous.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(nextQuantity, item.stock || 99) }
              : item
          );
        });
        return;
      }
      try {
        setRemoteCart(
          nextQuantity <= 0
            ? await cartService.remove(id)
            : await cartService.update(id, nextQuantity)
        );
      } catch (error) {
        showToast(getErrorMessage(error), "error");
      }
    },
    [isAuthenticated, setGuestItems, showToast]
  );

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) {
      setGuestItems([]);
      return;
    }
    try {
      setRemoteCart(await cartService.clear());
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    }
  }, [isAuthenticated, setGuestItems, showToast]);

  const value = useMemo(
    () => ({
      items,
      isDrawerOpen,
      justAddedId,
      isSyncing,
      openDrawer,
      closeDrawer,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      refreshCart: syncCart,
      ...summary,
    }),
    [
      items,
      isDrawerOpen,
      justAddedId,
      isSyncing,
      openDrawer,
      closeDrawer,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      syncCart,
      summary,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
