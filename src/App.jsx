import { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowDown, Search, Check } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { DEFAULT_SETTINGS } from './data/defaultData';
import { subscribeProducts, subscribeSettings } from './services/firebase';

/**
 * Determine whether current browser URL points to /admin (supports both pathname and hash routing).
 */
function isAdminRoute() {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || path.endsWith('/admin') || window.location.hash === '#admin';
}

export default function App() {
  const [route, setRoute] = useState(() => (isAdminRoute() ? 'admin' : 'store'));
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toast, setToast] = useState('');

  // Subscribe to Firestore (or localStorage fallback) in real time
  useEffect(() => {
    let loadedProducts = false;
    let loadedSettings = false;

    const markLoaded = () => {
      if (loadedProducts && loadedSettings) setIsLoading(false);
    };

    const unsubProducts = subscribeProducts((items) => {
      setProducts(items);
      loadedProducts = true;
      markLoaded();
    });

    const unsubSettings = subscribeSettings((data) => {
      setSettings(data);
      loadedSettings = true;
      markLoaded();
    });

    return () => {
      unsubProducts();
      unsubSettings();
    };
  }, []);

  // Update document title dynamically when shop name changes
  useEffect(() => {
    const shop = settings.shopName || 'fzsneakerzone';
    document.title =
      route === 'admin'
        ? `Admin — ${shop}`
        : `${shop} — Minimalist Sneakers & Streetwear`;
  }, [settings.shopName, route]);

  // Listen to browser back/forward navigation for /admin
  useEffect(() => {
    const onPopState = () => setRoute(isAdminRoute() ? 'admin' : 'store');
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const showToast = useCallback((message) => {
    setToast(message);
    window.clearTimeout(window.__fzToastTimer);
    window.__fzToastTimer = window.setTimeout(() => setToast(''), 3200);
  }, []);

  function navigateTo(nextRoute) {
    const base = import.meta.env.BASE_URL || '/';
    if (base !== '/') {
      const nextUrl = nextRoute === 'admin' ? `${base}#admin` : base;
      window.history.pushState({}, '', nextUrl);
    } else {
      const targetPath = nextRoute === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
    setRoute(nextRoute);
    setSelectedProduct(null);
    window.scrollTo({ top: 0 });
  }

  function handleSelectCategory(category) {
    setActiveCategory(category);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl && window.scrollY > 360) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  // ----------------- Admin Route -----------------
  if (route === 'admin') {
    return (
      <>
        <AdminDashboard
          products={products}
          settings={settings}
          onBackToStore={() => navigateTo('store')}
          onNotify={showToast}
        />
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            <Check size={14} strokeWidth={2.5} />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  // ----------------- Customer Storefront -----------------
  return (
    <div id="top" className="app-shell">
      <Navbar
        settings={settings}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        searchOpen={searchOpen}
        onToggleSearch={() => setSearchOpen((open) => !open)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAdmin={() => navigateTo('admin')}
      />

      {/* Minimalist High-Fashion Hero */}
      <section className="hero" aria-label="Featured collection">
        <div className="container hero-inner">
          <div>
            <p className="hero-eyebrow">New Season · Drop 01 / 2026</p>
            <h1 className="hero-title">
              Curated Streetwear
              <br />
              &amp; Sneakers.
            </h1>
          </div>
          <div className="hero-meta">
            <p className="hero-subtitle">
              Monochrome silhouettes, heavyweight fleece, and everyday runners. Select your size and order straight through WhatsApp.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <span>Shop Collection</span>
              <ArrowDown size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Live Product Grid */}
      <main id="catalog" className="container catalog-section">
        <div className="catalog-toolbar">
          <p className="catalog-count" aria-live="polite">
            {isLoading
              ? 'Loading catalog...'
              : `${visibleProducts.length} ${visibleProducts.length === 1 ? 'Item' : 'Items'}${
                  activeCategory !== 'All' ? ` in ${activeCategory}` : ''
                }`}
          </p>

          {(activeCategory !== 'All' || searchQuery.trim()) && (
            <div className="catalog-active-filter">
              {searchQuery.trim() && <span>Search: &ldquo;{searchQuery.trim()}&rdquo;</span>}
              <button
                type="button"
                className="reset-filter-btn"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="product-grid" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="product-card" style={{ pointerEvents: 'none' }}>
                <div className="product-card-media" />
                <div
                  style={{
                    height: '12px',
                    width: '60%',
                    background: 'var(--surface)',
                    marginBottom: '6px',
                  }}
                />
                <div style={{ height: '14px', width: '40%', background: 'var(--surface)' }} />
              </div>
            ))}
          </div>
        ) : visibleProducts.length > 0 ? (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={settings.currency || 'DA'}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={24} color="#71717A" strokeWidth={1.6} />
            <h3>No matching pieces</h3>
            <p>Try a different keyword or switch back to all categories.</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
            >
              Show All Products
            </button>
          </div>
        )}
      </main>

      <Footer settings={settings} onOpenAdmin={() => navigateTo('admin')} />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          settings={settings}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={14} strokeWidth={2.5} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
