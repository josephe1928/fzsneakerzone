// ============================================================================
// fzsneakerzone — Default Store Data, Categories, & Sample Products
// Used as the initial seed and localStorage fallback before Firebase is linked
// ============================================================================

export const CATEGORIES = ['All', 'Shoes', 'Hoodies', 'T-Shirts', 'Pants', 'Accessories'];

export const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');

export const DEFAULT_ADMIN_CODE = '3333';

export const DEFAULT_SETTINGS = {
  shopName: 'fzsneakerzone',
  currency: 'DA',
  whatsappNumber: '213667552256', // Updated with store WhatsApp number (+213 667 55 22 56)
  instagramUrl: 'https://www.instagram.com/fzsneakerzone_dz?fqnt=MTh6enoxd2F2b2JrbA==',
  tiktokUrl: 'https://tiktok.com/@fzsneakerzone',
  facebookUrl: 'https://facebook.com/fzsneakerzone',
  announcementText: 'Free delivery on orders over 10,000 DA — Order directly via WhatsApp',
  adminPassword: DEFAULT_ADMIN_CODE,
};

const BASE_URL = import.meta.env.BASE_URL || '/';

export const SAMPLE_PRODUCTS = [
  {
    id: 'fz-01-retro-runner',
    name: 'FZ-01 Retro Runner',
    category: 'Shoes',
    price: 14500,
    sizes: ['40', '41', '42', '43', '44', '45'],
    colors: ['Chalk / Black', 'Triple Black', 'Ash Gray'],
    description:
      'Sculpted multi-panel runner crafted with breathable mesh, brushed suede overlays, and a cushioned chunky rubber sole built for daily street wear.',
    inStock: true,
    imageUrl: `${BASE_URL}images/fz_retro_runner.jpg`,
    createdAt: 1735400006000,
  },
  {
    id: 'core-low-leather',
    name: 'Core Low Leather Sneaker',
    category: 'Shoes',
    price: 12800,
    sizes: ['40', '41', '42', '43', '44', '45'],
    colors: ['Matte Black', 'White / Black'],
    description:
      'Minimalist low-top silhouette featuring full-grain matte leather uppers, tonal waxed laces, and a stitched cupsole for a sharp, timeless look.',
    inStock: true,
    imageUrl: `${BASE_URL}images/fz_low_leather.jpg`,
    createdAt: 1735400005000,
  },
  {
    id: 'heavyweight-boxy-hoodie',
    name: 'Heavyweight Boxy Hoodie',
    category: 'Hoodies',
    price: 6500,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Washed Black', 'Heather Gray', 'Bone'],
    description:
      'Cut from 480gsm loopback French terry cotton with a dropped shoulder, boxy cropped hem, and a clean double-layered drawstring-free hood.',
    inStock: true,
    imageUrl: `${BASE_URL}images/fz_boxy_hoodie.jpg`,
    createdAt: 1735400004000,
  },
  {
    id: 'essential-graphic-tee',
    name: 'Essential Drop-Shoulder Tee',
    category: 'T-Shirts',
    price: 3200,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Optic White', 'Jet Black', 'Slate'],
    description:
      'Structured 260gsm combed cotton tee with a thick ribbed mock-neck collar, relaxed sleeves, and subtle monochrome tonal finish.',
    inStock: true,
    imageUrl: `${BASE_URL}images/fz_essential_tee.jpg`,
    createdAt: 1735400003000,
  },
  {
    id: 'tactical-cargo-pant',
    name: 'Wide-Leg Cargo Pant',
    category: 'Pants',
    price: 5900,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Matte Black', 'Charcoal'],
    description:
      'Relaxed wide-leg utility trousers in water-repellent cotton-nylon blend with gusseted bellow pockets and adjustable ankle bungee toggles.',
    inStock: true,
    imageUrl: `${BASE_URL}images/fz_cargo_pant.jpg`,
    createdAt: 1735400002000,
  },
  {
    id: 'monogram-cap',
    name: 'Structured Nylon 6-Panel Cap',
    category: 'Accessories',
    price: 2800,
    sizes: ['One Size'],
    colors: ['Obsidian', 'Steel Gray'],
    description:
      'Low-profile minimalist six-panel cap constructed from crisp matte ripstop nylon with a tonal curved brim and metal buckle strap.',
    inStock: true,
    imageUrl: `${BASE_URL}images/fz_monogram_cap.jpg`,
    createdAt: 1735400001000,
  },
];

// Algeria's 58 wilayas for fast autocomplete in the WhatsApp checkout form
export const ALGERIA_WILAYAS = [
  '01 - Adrar',
  '02 - Chlef',
  '03 - Laghouat',
  '04 - Oum El Bouaghi',
  '05 - Batna',
  '06 - Béjaïa',
  '07 - Biskra',
  '08 - Béchar',
  '09 - Blida',
  '10 - Bouira',
  '11 - Tamanrasset',
  '12 - Tébessa',
  '13 - Tlemcen',
  '14 - Tiaret',
  '15 - Tizi Ouzou',
  '16 - Algiers (Alger)',
  '17 - Djelfa',
  '18 - Jijel',
  '19 - Sétif',
  '20 - Saïda',
  '21 - Skikda',
  '22 - Sidi Bel Abbès',
  '23 - Annaba',
  '24 - Guelma',
  '25 - Constantine',
  '26 - Médéa',
  '27 - Mostaganem',
  '28 - M\'Sila',
  '29 - Mascara',
  '30 - Ouargla',
  '31 - Oran',
  '32 - El Bayadh',
  '33 - Illizi',
  '34 - Bordj Bou Arréridj',
  '35 - Boumerdès',
  '36 - El Tarf',
  '37 - Tindouf',
  '38 - Tissemsilt',
  '39 - El Oued',
  '40 - Khenchela',
  '41 - Souk Ahras',
  '42 - Tipaza',
  '43 - Mila',
  '44 - Aïn Defla',
  '45 - Naâma',
  '46 - Aïn Témouchent',
  '47 - Ghardaïa',
  '48 - Relizane',
  '49 - Timimoun',
  '50 - Bordj Badji Mokhtar',
  '51 - Ouled Djellal',
  '52 - Béni Abbès',
  '53 - In Salah',
  '54 - In Guezzam',
  '55 - Touggourt',
  '56 - Djanet',
  '57 - El M\'Ghair',
  '58 - El Meniaa',
];

/**
 * Format numeric prices cleanly with comma separators and currency code.
 * Example: formatPrice(14500, 'DA') -> "14,500 DA"
 */
export function formatPrice(amount, currency = 'DA') {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('en-US')} ${currency || 'DA'}`;
}

/**
 * Strip non-digits from phone numbers for wa.me links.
 */
export function sanitizePhone(value) {
  return String(value || '').replace(/[^\d]/g, '');
}
