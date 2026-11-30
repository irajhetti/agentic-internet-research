// Synthetic seed data. Harbour & Hearth Bakery is FICTIONAL: the business, town, people,
// products and prices are invented for a sandbox demo. Nothing here is a real offer.

export const BUSINESS = {
  name: 'Harbour & Hearth Bakery',
  fictional: true,
  description:
    'A fictional neighbourhood bakery used as a sandbox reference implementation for AI-agent-ready commerce. No real orders, payments or deliveries.',
  locality: 'Kelmouth (fictional town)',
  street: '1 Quay Street (fictional)',
  country: 'GB',
  // Ofcom reserves 01632 960000-960999 for drama, so this number cannot reach a real person.
  telephone: '+44 1632 960123',
  currency: 'GBP',
  opening_hours: [
    { days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '07:30', closes: '16:00' },
    { days: ['Sunday'], opens: '08:00', closes: '13:00' },
  ],
};

// Prices are integer pence. return_days counts from delivery.
export const PRODUCTS = [
  { id: 'harbour-sourdough', name: 'Harbour Sourdough Loaf', category: 'bread', price_pence: 450, stock: 30, perishable: true, return_days: 2,
    allergens: ['wheat'], description: 'Slow-fermented white sourdough with a dark, blistered crust. 800 g.' },
  { id: 'seeded-rye', name: 'Seeded Rye', category: 'bread', price_pence: 520, stock: 12, perishable: true, return_days: 2,
    allergens: ['rye', 'wheat', 'sesame'], description: 'Dense rye loaf with sunflower, linseed and sesame. 750 g.' },
  { id: 'cinnamon-buns-4', name: 'Cinnamon Buns (box of 4)', category: 'pastry', price_pence: 900, stock: 20, perishable: true, return_days: 2,
    allergens: ['wheat', 'milk', 'egg'], description: 'Cardamom dough rolled with cinnamon butter and baked to order.' },
  { id: 'sea-salt-brownies-6', name: 'Sea Salt Brownies (box of 6)', category: 'cake', price_pence: 1200, stock: 4, perishable: true, return_days: 2,
    allergens: ['milk', 'egg', 'wheat', 'soya'], description: 'Fudgy dark chocolate brownies finished with flaked sea salt.' },
  { id: 'saffron-loaf', name: 'Saffron Tea Loaf', category: 'cake', price_pence: 780, stock: 0, perishable: true, return_days: 2,
    allergens: ['wheat', 'milk', 'egg'], description: 'Saffron-scented fruit loaf. Seasonal, currently sold out.' },
  { id: 'linen-bread-bag', name: 'Linen Bread Bag', category: 'kitchen', price_pence: 1500, stock: 15, perishable: false, return_days: 14,
    allergens: [], description: 'Undyed linen bag that keeps a loaf crusty for longer. 30 x 40 cm.' },
];

export const POLICIES = {
  delivery: {
    area: 'Sandbox only: any syntactically valid UK postcode is accepted.',
    fee_pence: 250,
    free_over_pence: 3000,
    slots: 'Two-hour slots, mornings 08:00-10:00 and afternoons 15:00-17:00 (UK time), on the next four opening days.',
    handling_days: [0, 1],
    transit_days: [0, 1],
  },
  returns: {
    perishable:
      'Baked goods: tell us within 2 days of delivery if an item was damaged or not as described and we refund it. Baked goods cannot be returned because you changed your mind.',
    non_perishable: 'Non-food items: return within 14 days of delivery for any reason, free of charge.',
    refunds: 'Refunds go back to the original (sandbox) payment method. No real money moves in this demo.',
  },
};

export const SCOPES = {
  'catalog:read': 'See products, prices, stock and delivery slots',
  'orders:create': 'Create checkouts and place orders within your spending limits',
  'orders:read': 'See orders this agent placed and their tracking status',
  'returns:create': 'Start returns and sandbox refunds within the returns policy',
};

// Pre-registered public OAuth clients (PKCE, no client secret). Exact redirect URI match only.
export const CLIENTS = [
  { client_id: 'harbour-demo-agent', name: "Harbour & Hearth's own demo agent (sandbox)", redirect_uris: ['http://127.0.0.1/callback'] },
  { client_id: 'third-party-test-agent', name: 'Third-party test agent (sandbox)', redirect_uris: ['http://127.0.0.1/third-party/callback'] },
];

export const DEMO_USER = {
  id: 'usr_demo',
  username: 'demo',
  name: 'Alex Example (synthetic demo customer)',
  addresses: [{ line1: '2 Example Row', town: 'Kelmouth', postcode: 'ZZ1 1ZZ' }],
};
