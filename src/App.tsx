import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider, testFirestoreConnection } from './firebase';
import {
  ActiveView,
  CartItem,
  CategoryId,
  MenuItem,
  Offer,
  Order,
  OrderStatus,
  RestaurantSettings,
} from './types/restaurant';
import { DEFAULT_MENU_ITEMS, DEFAULT_OFFERS, DEFAULT_SETTINGS } from './data/seedMenu';
import {
  checkIsUserAdmin,
  deleteMenuItemFromFirestore,
  deleteOfferFromFirestore,
  saveMenuItemToFirestore,
  saveOfferToFirestore,
  saveSettingsToFirestore,
  seedInitialCatalogToFirestore,
  submitOrderToFirestore,
  subscribeMenuItems,
  subscribeOffers,
  subscribeOrders,
  subscribeSettings,
  updateOrderStatusInFirestore,
} from './services/restaurantService';
import { addItemToCart, removeCartItem, updateCartQuantity } from './utils/orderMath';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { MenuView } from './components/MenuView';
import { OffersView } from './components/OffersView';
import { ContactView } from './components/ContactView';
import { CartDrawer } from './components/CartDrawer';
import { AdminDashboard } from './components/AdminDashboard';

function FreezeAppContent() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [cartOpen, setCartOpen] = useState(false);

  // Live Restaurant State (backed by Firestore with deterministic seed fallback)
  const [settings, setSettings] = useState<RestaurantSettings>(DEFAULT_SETTINGS);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEFAULT_MENU_ITEMS);
  const [offers, setOffers] = useState<Offer[]>(DEFAULT_OFFERS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [hasFirestoreCatalog, setHasFirestoreCatalog] = useState(false);

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);

  // Auth & Manager State
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  // Startup connection validation, auth state, and settings subscription
  useEffect(() => {
    void testFirestoreConnection();

    const unsubSettings = subscribeSettings((nextSettings) => {
      setSettings(nextSettings);
    });

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        const adminOk = await checkIsUserAdmin(nextUser.uid, nextUser.email);
        setIsAdmin(adminOk);
      } else {
        setIsAdmin(false);
      }
    });

    return () => {
      unsubSettings();
      unsubAuth();
    };
  }, []);

  // Real-time catalog subscriptions (filtered for public visitors, full list for verified Admin)
  useEffect(() => {
    const unsubMenu = subscribeMenuItems(isAdmin, (items, fromDb) => {
      setMenuItems(items);
      setHasFirestoreCatalog(fromDb);
    });

    const unsubOffers = subscribeOffers(isAdmin, (nextOffers) => {
      setOffers(nextOffers);
    });

    return () => {
      unsubMenu();
      unsubOffers();
    };
  }, [isAdmin]);

  // Subscribe to customer orders ONLY when authenticated as verified Admin
  useEffect(() => {
    if (!isAdmin) return;
    const unsubOrders = subscribeOrders(
      (nextOrders) => setOrders(nextOrders),
      (err) => console.error('Orders subscription error:', err)
    );
    return () => unsubOrders();
  }, [isAdmin]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSelectCategoryFromHome = (catId: CategoryId) => {
    setSelectedCategory(catId);
    setActiveView('menu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddMenuItemToCart = (item: MenuItem, variantIndex = 0) => {
    const safeIdx = Math.min(variantIndex, Math.max(0, item.variants.length - 1));
    const variant = item.variants[safeIdx] ?? { label: 'عادي', price: 0 };
    setCart((prev) =>
      addItemToCart(prev, {
        itemId: item.id,
        name: item.name,
        categoryId: item.categoryId,
        variantLabel: variant.label,
        unitPrice: variant.price,
        imageKey: item.imageKey,
      })
    );
  };

  const handleAddOfferToCart = (offer: Offer) => {
    setCart((prev) =>
      addItemToCart(prev, {
        itemId: offer.id,
        name: offer.title,
        categoryId: 'offer',
        variantLabel: 'عرض خاص',
        unitPrice: offer.offerPrice,
        imageKey: offer.imageKey,
      })
    );
  };

  const handleSubmitOrder = async (orderPayload: Omit<Order, 'id' | 'createdAtMs'>) => {
    let savedId = `local_${Date.now()}`;
    try {
      savedId = await submitOrderToFirestore(orderPayload);
    } catch (err) {
      // Keep order confirmation resilient if offline while logging structured error
      console.error('Firestore submit order error:', err);
    }
    setOrders((prev) => [
      {
        ...orderPayload,
        id: savedId,
        createdAtMs: Date.now(),
      },
      ...prev,
    ]);
  };

  // --- Admin Mutations (Persist to Firestore when authenticated as Admin; live session update in Preview Mode) ---
  const handleSaveMenuItem = async (item: MenuItem) => {
    if (isAdmin) {
      await saveMenuItemToFirestore(item);
    }
    setMenuItems((prev) => {
      const exists = prev.some((m) => m.id === item.id);
      if (exists) return prev.map((m) => (m.id === item.id ? item : m));
      return [...prev, item];
    });
  };

  const handleDeleteMenuItem = async (itemId: string) => {
    if (isAdmin) {
      await deleteMenuItemFromFirestore(itemId);
    }
    setMenuItems((prev) => prev.filter((m) => m.id !== itemId));
  };

  const handleSaveOffer = async (offer: Offer) => {
    if (isAdmin) {
      await saveOfferToFirestore(offer);
    }
    setOffers((prev) => {
      const exists = prev.some((o) => o.id === offer.id);
      if (exists) return prev.map((o) => (o.id === offer.id ? offer : o));
      return [...prev, offer];
    });
  };

  const handleDeleteOffer = async (offerId: string) => {
    if (isAdmin) {
      await deleteOfferFromFirestore(offerId);
    }
    setOffers((prev) => prev.filter((o) => o.id !== offerId));
  };

  const handleSaveSettings = async (nextSettings: RestaurantSettings) => {
    if (isAdmin) {
      await saveSettingsToFirestore(nextSettings);
    }
    setSettings(nextSettings);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (isAdmin && !orderId.startsWith('local_')) {
      await updateOrderStatusInFirestore(orderId, status);
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const handleSeedCatalog = async () => {
    if (!isAdmin) return;
    await seedInitialCatalogToFirestore(menuItems, offers, settings);
    setHasFirestoreCatalog(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-white">
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            settings={settings}
            menuItems={menuItems}
            offers={offers}
            onNavigate={setActiveView}
            onSelectCategory={handleSelectCategoryFromHome}
            onQuickAdd={handleAddMenuItemToCart}
          />
        )}

        {activeView === 'menu' && (
          <MenuView
            menuItems={menuItems}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onAddToCart={handleAddMenuItemToCart}
          />
        )}

        {activeView === 'offers' && (
          <OffersView offers={offers} onAddOfferToCart={handleAddOfferToCart} />
        )}

        {activeView === 'contact' && <ContactView settings={settings} />}

        {activeView === 'admin' && (
          <AdminDashboard
            user={user}
            isAdmin={isAdmin}
            previewMode={previewMode}
            onEnablePreviewMode={() => setPreviewMode(true)}
            onDisablePreviewMode={() => setPreviewMode(false)}
            onSignInGoogle={async () => {
              await signInWithPopup(auth, googleProvider);
            }}
            onSignOut={async () => {
              await signOut(auth);
              setPreviewMode(false);
            }}
            menuItems={menuItems}
            offers={offers}
            settings={settings}
            orders={orders}
            hasFirestoreCatalog={hasFirestoreCatalog}
            onSeedCatalog={handleSeedCatalog}
            onSaveMenuItem={handleSaveMenuItem}
            onDeleteMenuItem={handleDeleteMenuItem}
            onSaveOffer={handleSaveOffer}
            onDeleteOffer={handleDeleteOffer}
            onSaveSettings={handleSaveSettings}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}
      </main>

      <Footer settings={settings} onNavigate={setActiveView} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        settings={settings}
        onUpdateQty={(key, delta) => setCart((prev) => updateCartQuantity(prev, key, delta))}
        onRemoveItem={(key) => setCart((prev) => removeCartItem(prev, key))}
        onClearCart={() => setCart([])}
        onSubmitOrder={handleSubmitOrder}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FreezeAppContent />
    </ErrorBoundary>
  );
}
