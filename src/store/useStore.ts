import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Language } from '../types/floral';

interface WanzahState {
  language: Language;
  selectedAreaId: string;
  promoBannerDismissed: boolean;
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  cartDrawerOpen: boolean;
  wishlistDrawerOpen: boolean;
  searchModalOpen: boolean;
  quickViewProductId: string | null;

  setLanguage: (lang: Language) => void;
  setSelectedAreaId: (areaId: string) => void;
  dismissPromoBanner: () => void;
  setCartDrawerOpen: (open: boolean) => void;
  setWishlistDrawerOpen: (open: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;
  setQuickViewProductId: (id: string | null) => void;

  addToCart: (item: Omit<CartItem, 'cartItemId'>) => string;
  updateCartItem: (cartItemId: string, updated: Omit<CartItem, 'cartItemId'>) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  toggleWishlist: (productId: string) => void;
  recordRecentlyViewed: (productId: string) => void;
}

function makeUniqueCartId(): string {
  return `ci_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// Compare customizations & messages so identical configurations merge cleanly,
// while any difference in wrapping, ribbon, color, add-ons, or message remains a separate item.
function areCartConfigurationsEqual(
  a: Omit<CartItem, 'cartItemId' | 'quantity'>,
  b: Omit<CartItem, 'cartItemId' | 'quantity'>,
): boolean {
  if (a.kind !== b.kind || a.productId !== b.productId) return false;
  if (a.kind === 'custom-bouquet' || b.kind === 'custom-bouquet') return false;
  return (
    JSON.stringify(a.customization) === JSON.stringify(b.customization) &&
    JSON.stringify(a.addons) === JSON.stringify(b.addons) &&
    JSON.stringify(a.personalMessage) === JSON.stringify(b.personalMessage)
  );
}

export const useWanzahStore = create<WanzahState>()(
  persist(
    (set, get) => ({
      language: 'en',
      selectedAreaId: 'al-mahalah',
      promoBannerDismissed: false,
      cart: [],
      wishlist: [],
      recentlyViewed: [],
      cartDrawerOpen: false,
      wishlistDrawerOpen: false,
      searchModalOpen: false,
      quickViewProductId: null,

      setLanguage: (language) => {
        if (typeof document !== 'undefined') {
          document.documentElement.lang = language;
          document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
        }
        set({ language });
      },

      setSelectedAreaId: (selectedAreaId) => set({ selectedAreaId }),
      dismissPromoBanner: () => set({ promoBannerDismissed: true }),
      setCartDrawerOpen: (cartDrawerOpen) => set({ cartDrawerOpen }),
      setWishlistDrawerOpen: (wishlistDrawerOpen) => set({ wishlistDrawerOpen }),
      setSearchModalOpen: (searchModalOpen) => set({ searchModalOpen }),
      setQuickViewProductId: (quickViewProductId) => set({ quickViewProductId }),

      addToCart: (incoming) => {
        const existing = get().cart.find((item) =>
          areCartConfigurationsEqual(item, incoming),
        );
        if (existing) {
          set({
            cart: get().cart.map((c) =>
              c.cartItemId === existing.cartItemId
                ? { ...c, quantity: c.quantity + incoming.quantity }
                : c,
            ),
          });
          return existing.cartItemId;
        }
        const newId = makeUniqueCartId();
        set({
          cart: [...get().cart, { ...incoming, cartItemId: newId }],
        });
        return newId;
      },

      updateCartItem: (cartItemId, updated) => {
        set({
          cart: get().cart.map((item) =>
            item.cartItemId === cartItemId ? { ...updated, cartItemId } : item,
          ),
        });
      },

      updateCartQuantity: (cartItemId, quantity) => {
        if (quantity <= 0) {
          set({ cart: get().cart.filter((i) => i.cartItemId !== cartItemId) });
          return;
        }
        set({
          cart: get().cart.map((i) =>
            i.cartItemId === cartItemId ? { ...i, quantity } : i,
          ),
        });
      },

      removeFromCart: (cartItemId) => {
        set({ cart: get().cart.filter((i) => i.cartItemId !== cartItemId) });
      },

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) => {
        const current = get().wishlist;
        if (current.includes(productId)) {
          set({ wishlist: current.filter((id) => id !== productId) });
        } else {
          set({ wishlist: [productId, ...current] });
        }
      },

      recordRecentlyViewed: (productId) => {
        const filtered = get().recentlyViewed.filter((id) => id !== productId);
        set({ recentlyViewed: [productId, ...filtered].slice(0, 8) });
      },
    }),
    {
      name: 'wanzah-boutique-v1',
      // Persist cart & wishlist only (no sensitive recipient/address fields)
      partialize: (state) => ({
        language: state.language,
        selectedAreaId: state.selectedAreaId,
        promoBannerDismissed: state.promoBannerDismissed,
        cart: state.cart,
        wishlist: state.wishlist,
        recentlyViewed: state.recentlyViewed,
      }),
    },
  ),
);
