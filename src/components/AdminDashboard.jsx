import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Package,
  Settings,
  Check,
  Search,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import { Logo } from './Logo';
import {
  PRODUCT_CATEGORIES,
  DEFAULT_ADMIN_CODE,
  formatPrice,
  sanitizePhone,
} from '../data/defaultData';
import {
  addProduct,
  updateProduct,
  deleteProduct,
  saveSettings,
  isLiveCloudActive,
  resetLocalDemoData,
} from '../services/firebase';

const EMPTY_PRODUCT_FORM = {
  id: null,
  name: '',
  category: 'Shoes',
  price: '',
  sizes: '40, 41, 42, 43, 44, 45',
  colors: 'Black, White',
  description: '',
  inStock: true,
  imageUrl: '',
};

/**
 * Compress an uploaded image file on the client side to keep Firestore documents
 * and localStorage well within free-tier size limits (no paid Storage bucket needed).
 */
function compressImageToDataUrl(file, maxWidth = 900, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#F4F4F5';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function parseCsvList(value, fallback) {
  const parts = String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : fallback;
}

/**
 * Full Admin Dashboard (Login + Manage Products + Store Settings).
 * Syncs live with Firebase Firestore when configured, or localStorage fallback.
 */
export function AdminDashboard({ products, settings, onBackToStore, onNotify }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem('fz_admin_auth') === '1'
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'settings'
  const [adminSearch, setAdminSearch] = useState('');

  // Product Form State
  const [formOpen, setFormOpen] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [productFormError, setProductFormError] = useState('');
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Delete Confirmation Modal
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Settings Form State
  const [settingsForm, setSettingsForm] = useState(() => ({
    shopName: settings.shopName || 'fzsneakerzone',
    currency: settings.currency || 'DA',
    whatsappNumber: settings.whatsappNumber || '',
    instagramUrl: settings.instagramUrl || '',
    tiktokUrl: settings.tiktokUrl || '',
    facebookUrl: settings.facebookUrl || '',
    announcementText: settings.announcementText || '',
    adminPassword: settings.adminPassword || DEFAULT_ADMIN_CODE,
  }));
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const expectedCode = String(settings.adminPassword || DEFAULT_ADMIN_CODE).trim();

  const filteredProducts = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, adminSearch]);

  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock).length,
    [products]
  );

  function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    if (passwordInput.trim() === expectedCode) {
      sessionStorage.setItem('fz_admin_auth', '1');
      setIsAuthenticated(true);
      setPasswordInput('');
    } else {
      setLoginError('Incorrect admin code. Please try again.');
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('fz_admin_auth');
    setIsAuthenticated(false);
    setPasswordInput('');
  }

  function openNewProductForm() {
    setProductFormError('');
    setProductForm({ ...EMPTY_PRODUCT_FORM });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openEditProductForm(product) {
    setProductFormError('');
    setProductForm({
      id: product.id,
      name: product.name || '',
      category: product.category || 'Shoes',
      price: String(product.price ?? ''),
      sizes: Array.isArray(product.sizes) ? product.sizes.join(', ') : '',
      colors: Array.isArray(product.colors) ? product.colors.join(', ') : '',
      description: product.description || '',
      inStock: Boolean(product.inStock),
      imageUrl: product.imageUrl || '',
    });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleImageFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProductFormError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }

    setIsUploadingImage(true);
    setProductFormError('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setProductForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      onNotify('Image uploaded and optimized.');
    } catch (err) {
      setProductFormError(err.message || 'Failed to process image.');
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    setProductFormError('');

    const name = productForm.name.trim();
    const price = Number(productForm.price);
    const imageUrl = productForm.imageUrl.trim();

    if (!name) {
      setProductFormError('Product name is required.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setProductFormError('Please enter a valid price greater than 0.');
      return;
    }
    if (!imageUrl) {
      setProductFormError('Please provide an Image URL or upload a photo.');
      return;
    }

    const payload = {
      name,
      category: productForm.category,
      price,
      sizes: parseCsvList(productForm.sizes, ['One Size']),
      colors: parseCsvList(productForm.colors, ['Standard']),
      description: productForm.description.trim() || 'Premium streetwear essential.',
      inStock: Boolean(productForm.inStock),
      imageUrl,
    };

    setIsSavingProduct(true);
    try {
      if (productForm.id) {
        await updateProduct(productForm.id, payload);
        onNotify(`Updated "${name}".`);
      } else {
        await addProduct(payload);
        onNotify(`Added "${name}" to the store.`);
      }
      setFormOpen(false);
      setProductForm(EMPTY_PRODUCT_FORM);
    } catch (err) {
      setProductFormError(err.message || 'Failed to save product.');
    } finally {
      setIsSavingProduct(false);
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    try {
      await deleteProduct(pendingDelete.id);
      onNotify(`Deleted "${pendingDelete.name}".`);
      setPendingDelete(null);
    } catch (err) {
      onNotify(err.message || 'Failed to delete product.');
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await saveSettings({
        ...settingsForm,
        whatsappNumber: sanitizePhone(settingsForm.whatsappNumber),
        adminPassword: settingsForm.adminPassword.trim() || DEFAULT_ADMIN_CODE,
      });
      onNotify('Store settings saved & synced.');
    } catch (err) {
      onNotify(err.message || 'Failed to save settings.');
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function handleResetDemo() {
    if (!window.confirm('Reset local preview catalog back to the 6 default sample items?')) return;
    await resetLocalDemoData();
    onNotify('Sample catalog restored.');
  }

  // Sync settings form when switching to settings tab
  function switchTab(tab) {
    if (tab === 'settings') {
      setSettingsForm({
        shopName: settings.shopName || 'fzsneakerzone',
        currency: settings.currency || 'DA',
        whatsappNumber: settings.whatsappNumber || '',
        instagramUrl: settings.instagramUrl || '',
        tiktokUrl: settings.tiktokUrl || '',
        facebookUrl: settings.facebookUrl || '',
        announcementText: settings.announcementText || '',
        adminPassword: settings.adminPassword || DEFAULT_ADMIN_CODE,
      });
    }
    setActiveTab(tab);
  }

  // ----------------- Login View -----------------
  if (!isAuthenticated) {
    return (
      <div className="admin-page">
        <header className="admin-topbar">
          <div className="container admin-topbar-inner">
            <Logo variant="dark" height={22} shopName={settings.shopName} />
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onBackToStore}
            >
              <ArrowLeft size={14} />
              <span>Storefront</span>
            </button>
          </div>
        </header>

        <div className="admin-login-wrap">
          <div className="admin-login-card">
            <div className="admin-login-head">
              <div className="sync-badge" style={{ width: 'fit-content' }}>
                <span className={`sync-dot ${isLiveCloudActive ? '' : 'is-local'}`} />
                {isLiveCloudActive ? 'Firebase Live Sync' : 'Local Preview Mode'}
              </div>
              <h1>Admin Access</h1>
              <p>
                Enter your admin code to manage products, pricing, stock, and store settings.
              </p>
            </div>

            <form className="modal-form" onSubmit={handleLogin}>
              {loginError && <p className="form-error" role="alert">{loginError}</p>}

              <label className="field">
                <span className="field-label">Admin Code</span>
                <input
                  id="admin-password-input"
                  type="password"
                  className="input"
                  placeholder="Enter admin code"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoFocus
                  required
                />
              </label>

              <button id="btn-admin-login" type="submit" className="btn btn-primary btn-full">
                Sign In to Dashboard
              </button>
            </form>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onBackToStore}
            >
              <ArrowLeft size={13} />
              <span>Return to {settings.shopName || 'fzsneakerzone'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ----------------- Authenticated Admin Dashboard -----------------
  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div className="admin-topbar-left">
            <Logo variant="dark" height={20} shopName={settings.shopName} />
            <span className="sync-badge admin-desktop-only">
              <span className={`sync-dot ${isLiveCloudActive ? '' : 'is-local'}`} />
              {isLiveCloudActive ? 'Live Cloud Sync' : 'Local Mode'}
            </span>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onBackToStore}
            >
              <ArrowLeft size={13} />
              <span className="admin-desktop-only">View Store</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleLogout}
              aria-label="Log out"
            >
              <LogOut size={14} />
              <span className="admin-desktop-only">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-main">
        {!isLiveCloudActive && (
          <div className="firebase-notice">
            <div>
              <strong>Running in Local Preview Mode (localStorage fallback):</strong> All edits work immediately on this browser and across open tabs.
            </div>
            <div>
              To sync live for every customer on every device, paste your free Firebase project keys into{' '}
              <code>src/services/firebase.js</code>.
            </div>
          </div>
        )}

        {/* Quick Overview Metrics */}
        <div className="admin-stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Products</div>
            <div className="stat-value">{products.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">In Stock</div>
            <div className="stat-value">{inStockCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Sold Out</div>
            <div className="stat-value">{products.length - inStockCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Currency</div>
            <div className="stat-value">{settings.currency || 'DA'}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="admin-tabs" role="tablist">
          <button
            id="admin-tab-products"
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            className={`admin-tab ${activeTab === 'products' ? 'is-active' : ''}`}
            onClick={() => switchTab('products')}
          >
            <Package size={15} />
            <span>Manage Products</span>
          </button>
          <button
            id="admin-tab-settings"
            type="button"
            role="tab"
            aria-selected={activeTab === 'settings'}
            className={`admin-tab ${activeTab === 'settings' ? 'is-active' : ''}`}
            onClick={() => switchTab('settings')}
          >
            <Settings size={15} />
            <span>Store Settings</span>
          </button>
        </div>

        {/* TAB 1: Manage Products */}
        {activeTab === 'products' && (
          <div className="admin-panel">
            {formOpen ? (
              <div>
                <div className="admin-panel-head">
                  <h2>{productForm.id ? 'Edit Product' : 'Add New Product'}</h2>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setFormOpen(false);
                      setProductForm(EMPTY_PRODUCT_FORM);
                    }}
                  >
                    Cancel
                  </button>
                </div>

                <form className="admin-form-grid" onSubmit={handleSaveProduct} noValidate>
                  {productFormError && (
                    <p className="form-error col-span-full" role="alert">
                      {productFormError}
                    </p>
                  )}

                  <label className="field">
                    <span className="field-label">Product Name *</span>
                    <input
                      id="prod-name-input"
                      type="text"
                      className="input"
                      placeholder="e.g., FZ-02 Court Sneaker"
                      value={productForm.name}
                      onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </label>

                  <label className="field">
                    <span className="field-label">Category *</span>
                    <select
                      id="prod-category-input"
                      className="select"
                      value={productForm.category}
                      onChange={(e) => {
                        const category = e.target.value;
                        setProductForm((f) => ({
                          ...f,
                          category,
                          // Smart default sizes when creating a new item
                          sizes:
                            !f.id && category === 'Shoes'
                              ? '40, 41, 42, 43, 44, 45'
                              : !f.id && category === 'Accessories'
                                ? 'One Size'
                                : !f.id
                                  ? 'S, M, L, XL'
                                  : f.sizes,
                        }));
                      }}
                    >
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span className="field-label">Price ({settings.currency || 'DA'}) *</span>
                    <input
                      id="prod-price-input"
                      type="number"
                      min="1"
                      step="1"
                      className="input"
                      placeholder="e.g., 14500"
                      value={productForm.price}
                      onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))}
                      required
                    />
                  </label>

                  <div className="field">
                    <span className="field-label">Availability</span>
                    <div className="toggle-row">
                      <span style={{ fontSize: '13px', fontWeight: 500 }}>
                        {productForm.inStock ? 'In Stock (Visible for Order)' : 'Sold Out'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={productForm.inStock}
                        className={`toggle-switch ${productForm.inStock ? 'is-on' : ''}`}
                        onClick={() => setProductForm((f) => ({ ...f, inStock: !f.inStock }))}
                      >
                        <span className="toggle-thumb" />
                      </button>
                    </div>
                  </div>

                  <label className="field">
                    <span className="field-label">Available Sizes (comma-separated)</span>
                    <input
                      id="prod-sizes-input"
                      type="text"
                      className="input"
                      placeholder="40, 41, 42, 43, 44, 45  or  S, M, L, XL"
                      value={productForm.sizes}
                      onChange={(e) => setProductForm((f) => ({ ...f, sizes: e.target.value }))}
                    />
                  </label>

                  <label className="field">
                    <span className="field-label">Available Colors (comma-separated)</span>
                    <input
                      id="prod-colors-input"
                      type="text"
                      className="input"
                      placeholder="Black, White, Ash Gray"
                      value={productForm.colors}
                      onChange={(e) => setProductForm((f) => ({ ...f, colors: e.target.value }))}
                    />
                  </label>

                  <div className="field col-span-full">
                    <span className="field-label">Product Image (URL or Upload) *</span>
                    <div className="image-upload-row">
                      <div className="image-preview-box">
                        {productForm.imageUrl ? (
                          <img src={productForm.imageUrl} alt="Product preview" />
                        ) : (
                          <ImageIcon size={22} />
                        )}
                      </div>
                      <div className="upload-controls">
                        <input
                          id="prod-image-url"
                          type="url"
                          className="input"
                          placeholder="Paste direct image URL (https://...)"
                          value={productForm.imageUrl}
                          onChange={(e) =>
                            setProductForm((f) => ({ ...f, imageUrl: e.target.value }))
                          }
                        />
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                          <label className="file-upload-label">
                            <Upload size={13} />
                            <span>{isUploadingImage ? 'Optimizing...' : 'Upload Image File'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={handleImageFileUpload}
                              disabled={isUploadingImage}
                            />
                          </label>
                          <span className="field-hint">
                            Auto-compressed to fit Firestore free tier.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <label className="field col-span-full">
                    <span className="field-label">Description</span>
                    <textarea
                      id="prod-desc-input"
                      className="textarea"
                      placeholder="Materials, fit, and key details..."
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm((f) => ({ ...f, description: e.target.value }))
                      }
                    />
                  </label>

                  <div className="form-actions col-span-full">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => {
                        setFormOpen(false);
                        setProductForm(EMPTY_PRODUCT_FORM);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      id="btn-save-product"
                      type="submit"
                      className="btn btn-primary"
                      disabled={isSavingProduct || isUploadingImage}
                    >
                      <Check size={15} />
                      <span>
                        {isSavingProduct
                          ? 'Saving...'
                          : productForm.id
                            ? 'Save Changes'
                            : 'Add Product'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                <div className="admin-panel-head">
                  <h2>Catalog ({filteredProducts.length})</h2>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {!isLiveCloudActive && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={handleResetDemo}
                        title="Restore 6 sample products"
                      >
                        <RotateCcw size={13} />
                        <span>Reset Demo</span>
                      </button>
                    )}
                    <button
                      id="btn-add-new-product"
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={openNewProductForm}
                    >
                      <Plus size={14} />
                      <span>Add Product</span>
                    </button>
                  </div>
                </div>

                <div className="search-input-wrap" style={{ marginBottom: '16px' }}>
                  <Search size={15} className="search-input-icon" aria-hidden="true" />
                  <input
                    type="search"
                    className="search-input"
                    placeholder="Filter catalog by name or category..."
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                  />
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="empty-state">
                    <p>No products match your search.</p>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={openNewProductForm}
                    >
                      <Plus size={14} />
                      <span>Add First Product</span>
                    </button>
                  </div>
                ) : (
                  <div className="admin-product-list">
                    {filteredProducts.map((product) => (
                      <div key={product.id} className="admin-product-row">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="admin-row-thumb"
                        />
                        <div className="admin-row-main">
                          <h3 className="admin-row-title">{product.name}</h3>
                          <div className="admin-row-meta">
                            {product.category} · {product.sizes?.join(', ')}
                          </div>
                          <div
                            className="admin-mobile-only"
                            style={{ alignItems: 'center', gap: '8px', marginTop: '6px' }}
                          >
                            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '13px' }}>
                              {formatPrice(product.price, settings.currency)}
                            </strong>
                            <span className={`stock-pill ${product.inStock ? '' : 'is-out'}`}>
                              {product.inStock ? 'In Stock' : 'Sold Out'}
                            </span>
                          </div>
                        </div>

                        <div className="admin-desktop-only" style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>
                          {formatPrice(product.price, settings.currency)}
                        </div>

                        <div className="admin-desktop-only">
                          <span className={`stock-pill ${product.inStock ? '' : 'is-out'}`}>
                            {product.inStock ? 'In Stock' : 'Sold Out'}
                          </span>
                        </div>

                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openEditProductForm(product)}
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => setPendingDelete(product)}
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 2: Store Settings */}
        {activeTab === 'settings' && (
          <div className="admin-panel">
            <div className="admin-panel-head">
              <h2>Store Settings</h2>
            </div>

            <form className="admin-form-grid" onSubmit={handleSaveSettings}>
              <label className="field">
                <span className="field-label">Shop Name</span>
                <input
                  id="set-shop-name"
                  type="text"
                  className="input"
                  value={settingsForm.shopName}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, shopName: e.target.value }))}
                  required
                />
              </label>

              <label className="field">
                <span className="field-label">Currency</span>
                <input
                  id="set-currency"
                  type="text"
                  className="input"
                  placeholder="DA"
                  value={settingsForm.currency}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, currency: e.target.value }))}
                  required
                />
              </label>

              <label className="field">
                <span className="field-label">WhatsApp Order Number</span>
                <input
                  id="set-whatsapp"
                  type="text"
                  className="input"
                  placeholder="213550123456"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, whatsappNumber: e.target.value }))
                  }
                  required
                />
                <span className="field-hint">
                  Country code + number, digits only. Preview: wa.me/
                  {sanitizePhone(settingsForm.whatsappNumber) || '213667552256'}
                </span>
              </label>

              <label className="field">
                <span className="field-label">Admin Access Code</span>
                <input
                  id="set-admin-code"
                  type="text"
                  className="input"
                  value={settingsForm.adminPassword}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, adminPassword: e.target.value }))
                  }
                  required
                />
                <span className="field-hint">Used to unlock the Admin Dashboard.</span>
              </label>

              <label className="field col-span-full">
                <span className="field-label">Announcement Banner Text</span>
                <input
                  id="set-announcement"
                  type="text"
                  className="input"
                  placeholder="Free delivery on orders over 10,000 DA"
                  value={settingsForm.announcementText}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, announcementText: e.target.value }))
                  }
                />
              </label>

              <label className="field">
                <span className="field-label">Instagram URL</span>
                <input
                  id="set-instagram"
                  type="url"
                  className="input"
                  placeholder="https://www.instagram.com/fzsneakerzone_dz"
                  value={settingsForm.instagramUrl}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, instagramUrl: e.target.value }))
                  }
                />
              </label>

              <label className="field">
                <span className="field-label">TikTok URL</span>
                <input
                  id="set-tiktok"
                  type="url"
                  className="input"
                  placeholder="https://tiktok.com/@fzsneakerzone"
                  value={settingsForm.tiktokUrl}
                  onChange={(e) => setSettingsForm((s) => ({ ...s, tiktokUrl: e.target.value }))}
                />
              </label>

              <label className="field col-span-full">
                <span className="field-label">Facebook URL</span>
                <input
                  id="set-facebook"
                  type="url"
                  className="input"
                  placeholder="https://facebook.com/fzsneakerzone"
                  value={settingsForm.facebookUrl}
                  onChange={(e) =>
                    setSettingsForm((s) => ({ ...s, facebookUrl: e.target.value }))
                  }
                />
              </label>

              <div className="form-actions col-span-full">
                <button
                  id="btn-save-settings"
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSavingSettings}
                >
                  <Check size={15} />
                  <span>{isSavingSettings ? 'Saving...' : 'Save Store Settings'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setPendingDelete(null);
          }}
        >
          <div className="confirm-dialog">
            <h3>Delete Product?</h3>
            <p>
              Are you sure you want to permanently remove <strong>{pendingDelete.name}</strong> from
              the live store? This cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={isDeleting}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>
              <button
                id="btn-confirm-delete"
                type="button"
                className="btn btn-primary btn-sm"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
              >
                {isDeleting ? 'Deleting...' : 'Delete Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
