import { useState, useEffect } from 'react';
import { X, Minus, Plus, ArrowLeft, MessageCircle, ExternalLink, CheckCircle2 } from 'lucide-react';
import { ALGERIA_WILAYAS, formatPrice, sanitizePhone } from '../data/defaultData';

/**
 * Product Detail Modal with selectable Size, Color, Quantity,
 * and integrated two-step WhatsApp Ordering Flow.
 */
export function ProductModal({ product, settings, onClose }) {
  const sizes = product.sizes?.length ? product.sizes : ['One Size'];
  const colors = product.colors?.length ? product.colors : ['Standard'];

  const [selectedSize, setSelectedSize] = useState(sizes[0]);
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [quantity, setQuantity] = useState(1);
  const [step, setStep] = useState('detail'); // 'detail' | 'checkout' | 'done'

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerWilaya, setCustomerWilaya] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');

  // Lock body scroll and listen for Escape key while modal is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const currency = settings.currency || 'DA';
  const totalPrice = (Number(product.price) || 0) * quantity;
  const shopName = settings.shopName || 'fzsneakerzone';
  const targetPhone = sanitizePhone(settings.whatsappNumber) || '213667552256';

  function handleBuildAndOpenWhatsApp(e) {
    e.preventDefault();
    setFormError('');

    const name = customerName.trim();
    const phone = customerPhone.trim();
    const wilaya = customerWilaya.trim();
    const address = customerAddress.trim();

    if (!name) {
      setFormError('Please enter your full name.');
      return;
    }
    if (sanitizePhone(phone).length < 8) {
      setFormError('Please enter a valid phone number.');
      return;
    }
    if (!wilaya) {
      setFormError('Please select or enter your city / wilaya.');
      return;
    }

    const lines = [
      `Hello *${shopName}*, I would like to place an order:`,
      '',
      `*Shop:* ${shopName}`,
      `*Product:* ${product.name}`,
      `*Size:* ${selectedSize}`,
      `*Color:* ${selectedColor}`,
      `*Quantity:* ${quantity}`,
      `*Total Price:* ${formatPrice(totalPrice, currency)}`,
      '',
      `*Customer Details:*`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `City / Wilaya: ${wilaya}`,
      address ? `Address: ${address}` : null,
    ].filter((line) => line !== null);

    const encodedMessage = encodeURIComponent(lines.join('\n'));
    const url = `https://wa.me/${targetPhone}?text=${encodedMessage}`;

    setWhatsappUrl(url);
    setStep('done');

    // Open WhatsApp automatically in a new tab/app
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog">
        <button
          id="btn-close-modal"
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          <X size={18} strokeWidth={1.8} />
        </button>

        <div className="modal-grid">
          <div className="modal-media">
            <img src={product.imageUrl} alt={product.name} className="modal-img" />
          </div>

          <div className="modal-body">
            {step === 'detail' && (
              <>
                <div>
                  <div className="modal-cat">
                    {product.category} {!product.inStock ? '· Sold Out' : '· In Stock'}
                  </div>
                  <h2 id="product-modal-title" className="modal-title">
                    {product.name}
                  </h2>
                  <div className="modal-price">{formatPrice(product.price, currency)}</div>
                </div>

                <p className="modal-desc">{product.description}</p>

                {/* Size Selector */}
                <div className="option-group">
                  <div className="option-label">
                    Size <span>Selected: {selectedSize}</span>
                  </div>
                  <div className="option-list">
                    {sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        className={`option-btn ${selectedSize === size ? 'is-selected' : ''}`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Selector */}
                <div className="option-group">
                  <div className="option-label">
                    Color <span>Selected: {selectedColor}</span>
                  </div>
                  <div className="option-list">
                    {colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`option-btn ${selectedColor === color ? 'is-selected' : ''}`}
                        onClick={() => setSelectedColor(color)}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity & Subtotal */}
                <div className="qty-row">
                  <span className="field-label">Quantity</span>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-val" aria-live="polite">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <button
                  id="btn-start-whatsapp-order"
                  type="button"
                  className="btn btn-primary btn-full"
                  disabled={!product.inStock}
                  onClick={() => setStep('checkout')}
                >
                  <MessageCircle size={16} strokeWidth={2} />
                  <span>
                    {product.inStock
                      ? `Order on WhatsApp — ${formatPrice(totalPrice, currency)}`
                      : 'Currently Sold Out'}
                  </span>
                </button>

                <p className="modal-hint">
                  Cash on delivery available · Instant confirmation via WhatsApp
                </p>
              </>
            )}

            {step === 'checkout' && (
              <>
                <button
                  type="button"
                  className="modal-back-btn"
                  onClick={() => {
                    setFormError('');
                    setStep('detail');
                  }}
                >
                  <ArrowLeft size={14} />
                  <span>Back to options</span>
                </button>

                <div>
                  <div className="modal-cat">WhatsApp Order Details</div>
                  <h2 id="product-modal-title" className="modal-title" style={{ fontSize: '1.35rem' }}>
                    Where should we deliver?
                  </h2>
                </div>

                <div className="order-summary-box">
                  <div className="order-summary-line">
                    <span>{product.name}</span>
                    <span>x{quantity}</span>
                  </div>
                  <div className="order-summary-line">
                    <span>
                      Size: {selectedSize} · Color: {selectedColor}
                    </span>
                    <span>{formatPrice(product.price, currency)}</span>
                  </div>
                  <div className="order-summary-line is-total">
                    <span>Total</span>
                    <span>{formatPrice(totalPrice, currency)}</span>
                  </div>
                </div>

                <form className="modal-form" onSubmit={handleBuildAndOpenWhatsApp} noValidate>
                  {formError && <p className="form-error" role="alert">{formError}</p>}

                  <label className="field">
                    <span className="field-label">Full Name *</span>
                    <input
                      id="order-customer-name"
                      type="text"
                      className="input"
                      placeholder="e.g., Amine Benali"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      autoFocus
                    />
                  </label>

                  <label className="field">
                    <span className="field-label">Phone Number *</span>
                    <input
                      id="order-customer-phone"
                      type="tel"
                      className="input"
                      placeholder="e.g., 0550 12 34 56"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                    />
                  </label>

                  <label className="field">
                    <span className="field-label">City / Wilaya *</span>
                    <input
                      id="order-customer-wilaya"
                      type="text"
                      list="algeria-wilayas-list"
                      className="input"
                      placeholder="Select or type your wilaya (e.g., 16 - Algiers)"
                      value={customerWilaya}
                      onChange={(e) => setCustomerWilaya(e.target.value)}
                      required
                    />
                    <datalist id="algeria-wilayas-list">
                      {ALGERIA_WILAYAS.map((w) => (
                        <option key={w} value={w} />
                      ))}
                    </datalist>
                  </label>

                  <label className="field">
                    <span className="field-label">Street Address (Optional)</span>
                    <input
                      id="order-customer-address"
                      type="text"
                      className="input"
                      placeholder="Commune, neighborhood, or landmark"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                    />
                  </label>

                  <button
                    id="btn-confirm-whatsapp-order"
                    type="submit"
                    className="btn btn-primary btn-full"
                  >
                    <MessageCircle size={16} strokeWidth={2} />
                    <span>Send Order on WhatsApp</span>
                  </button>
                </form>
              </>
            )}

            {step === 'done' && (
              <div className="wa-success-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={20} strokeWidth={2} />
                  <h2 id="product-modal-title" style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '18px', textTransform: 'uppercase' }}>
                    Order Ready on WhatsApp
                  </h2>
                </div>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink-secondary)' }}>
                  Your pre-filled order message for <strong>{product.name}</strong> ({selectedSize} /{' '}
                  {selectedColor}, x{quantity} — <strong>{formatPrice(totalPrice, currency)}</strong>)
                  has been generated. Tap below if WhatsApp didn&apos;t open automatically.
                </p>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-full"
                >
                  <ExternalLink size={15} />
                  <span>Open WhatsApp Chat</span>
                </a>

                <button
                  type="button"
                  className="btn btn-outline btn-full"
                  onClick={onClose}
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
