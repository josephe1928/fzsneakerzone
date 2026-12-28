import { Search, X, Shield } from 'lucide-react';
import { Logo } from './Logo';
import { CATEGORIES } from '../data/defaultData';

/**
 * Sticky minimalist navigation bar with announcement banner, logo,
 * center category links, expandable live search bar, and subtle Admin trigger.
 */
export function Navbar({
  settings,
  activeCategory,
  onSelectCategory,
  searchOpen,
  onToggleSearch,
  searchQuery,
  onSearchChange,
  onOpenAdmin,
}) {
  return (
    <>
      {settings.announcementText?.trim() && (
        <div className="announcement-bar" role="region" aria-label="Store announcement">
          {settings.announcementText}
        </div>
      )}

      <header className="site-header">
        <div className="container header-inner">
          <a
            href="#top"
            className="logo-link"
            onClick={(e) => {
              e.preventDefault();
              onSelectCategory('All');
              onSearchChange('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label={`${settings.shopName || 'fzsneakerzone'} Home`}
          >
            <Logo variant="dark" height={24} shopName={settings.shopName} />
          </a>

          {/* Desktop Center Categories */}
          <nav className="nav-desktop" aria-label="Product categories">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                id={`nav-cat-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                type="button"
                className={`nav-link ${activeCategory === category ? 'is-active' : ''}`}
                onClick={() => onSelectCategory(category)}
              >
                {category}
              </button>
            ))}
          </nav>

          {/* Right Actions: Search + Admin */}
          <div className="header-actions">
            <button
              id="btn-toggle-search"
              type="button"
              className={`icon-btn ${searchOpen ? 'is-active' : ''}`}
              onClick={onToggleSearch}
              aria-label={searchOpen ? 'Close search' : 'Search products'}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X size={18} strokeWidth={1.8} /> : <Search size={18} strokeWidth={1.8} />}
            </button>

            <button
              id="btn-open-admin"
              type="button"
              className="admin-nav-btn"
              onClick={onOpenAdmin}
              aria-label="Open Admin Dashboard"
            >
              <Shield size={13} strokeWidth={2} />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Category Filter Strip */}
        <nav className="nav-mobile-strip" aria-label="Mobile product categories">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-chip ${activeCategory === category ? 'is-active' : ''}`}
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </button>
          ))}
        </nav>

        {/* Live Search Panel */}
        {searchOpen && (
          <div className="search-bar-panel">
            <div className="container search-bar-inner">
              <div className="search-input-wrap">
                <Search size={16} className="search-input-icon" aria-hidden="true" />
                <input
                  id="catalog-search-input"
                  type="search"
                  className="search-input"
                  placeholder="Search sneakers, hoodies, tees, cargo pants..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  autoFocus
                  aria-label="Search products by name"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onToggleSearch}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
