/**
 * Bold minimalist typographic SVG logo for "fzsneakerzone".
 * Combines a tight geometric "FZ" monogram beside uppercase tracked "SNEAKERZONE".
 *
 * @param {object} props
 * @param {'dark' | 'light'} [props.variant='dark'] - 'dark' for white backgrounds, 'light' for black footer
 * @param {number} [props.height=26] - Rendered height in pixels
 * @param {string} [props.shopName='fzsneakerzone'] - Dynamic brand label override from Store Settings
 */
export function Logo({ variant = 'dark', height = 26, shopName = 'fzsneakerzone' }) {
  const isLight = variant === 'light';
  const boxFill = isLight ? '#FFFFFF' : '#0A0A0A';
  const monoFill = isLight ? '#0A0A0A' : '#FFFFFF';
  const textFill = isLight ? '#FFFFFF' : '#0A0A0A';

  // Derive the wordmark beside the FZ monogram dynamically while keeping crisp default styling
  const raw = (shopName || 'fzsneakerzone').trim();
  const displayWord = /^fz/i.test(raw) && raw.length > 2 ? raw.slice(2).toUpperCase() : raw.toUpperCase();
  const monogram = /^fz/i.test(raw) ? 'FZ' : raw.slice(0, 2).toUpperCase() || 'FZ';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 218 36"
      height={height}
      role="img"
      aria-label={raw}
      style={{ width: 'auto', display: 'block' }}
    >
      {/* Geometric Monogram Block */}
      <rect x="0" y="2" width="38" height="32" fill={boxFill} />
      {monogram === 'FZ' ? (
        <g fill={monoFill}>
          {/* Bold geometric F */}
          <path d="M6.5 9H18.5V12.6H10.7V16.1H17.2V19.6H10.7V27H6.5V9Z" />
          {/* Bold geometric Z */}
          <path d="M20.2 9H31.8V12.3L25.1 23.4H32V27H20V23.6L26.7 12.6H20.2V9Z" />
        </g>
      ) : (
        <text
          x="19"
          y="23.5"
          textAnchor="middle"
          fill={monoFill}
          fontFamily="'Space Grotesk', 'Inter', sans-serif"
          fontSize="16"
          fontWeight="700"
          letterSpacing="-0.02em"
        >
          {monogram}
        </text>
      )}

      {/* Uppercase Wordmark */}
      <text
        x="48"
        y="24"
        fill={textFill}
        fontFamily="'Space Grotesk', 'Inter', sans-serif"
        fontSize="17"
        fontWeight="700"
        letterSpacing="2.4"
      >
        {displayWord}
      </text>
    </svg>
  );
}
