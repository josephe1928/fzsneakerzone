import { useState } from 'react';
import { Eye, Plus } from 'lucide-react';
import { formatPrice } from '../data/defaultData';

/**
 * Clean monochrome product card with hover zoom, stock state, and quick-view cue.
 */
export function ProductCard({ product, currency, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      id={`product-card-${product.id}`}
      type="button"
      className={`product-card ${!product.inStock ? 'is-out-of-stock' : ''}`}
      onClick={() => onSelect(product)}
      aria-label={`View details for ${product.name}`}
    >
      <div className="product-card-media">
        {!imgFailed && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="product-card-img"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-display)',
              fontSize: '12px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--ink-muted)',
              padding: '16px',
              textAlign: 'center',
            }}
          >
            {product.name}
          </div>
        )}

        {!product.inStock && (
          <span className="product-badge is-light">Sold Out</span>
        )}

        <div className="quick-view-bar" aria-hidden="true">
          <Eye size={13} strokeWidth={2} />
          <span>Quick View</span>
        </div>

        <span className="quick-view-pill-mobile" aria-hidden="true">
          <Plus size={14} strokeWidth={2} />
        </span>
      </div>

      <div className="product-card-info">
        <span className="product-card-cat">{product.category}</span>
        <h3 className="product-card-name">{product.name}</h3>
        <div className="product-card-price-row">
          <span className="product-card-price">{formatPrice(product.price, currency)}</span>
          {product.colors?.length > 1 && (
            <span className="product-card-colors">{product.colors.length} colors</span>
          )}
        </div>
      </div>
    </button>
  );
}
