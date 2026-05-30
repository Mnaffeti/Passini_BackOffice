/* ============================================================
   PASSINI — Tunisian seed data
   Currency: TND, 3 decimals (e.g. 45.000 DT)
   ============================================================ */

const day = 86400000;
const now = new Date('2026-05-29T10:20:00');

function d(offsetDays, h = 20, m = 0) {
  const x = new Date(now.getTime() + offsetDays * day);
  x.setHours(h, m, 0, 0);
  return x.toISOString();
}

const CITIES = ['Tunis', 'Radès', 'Sfax', 'Sousse', 'Hammamet', 'Carthage', 'Monastir', 'Nabeul'];

const events = [
  {
    id: 'evt_esp_eto',
    slug: 'esperance-etoile-2026',
    title: 'Espérance ST — Étoile du Sahel',
    category: 'SPORT', subCategory: 'Football · Ligue 1',
    venueName: 'Stade Hammadi Agrebi', venueAddress: 'Cité Olympique, Radès', city: 'Radès',
    startsAt: d(4, 18, 0), endsAt: d(4, 20, 0),
    saleStartsAt: d(-20), saleEndsAt: d(4, 17, 0),
    status: 'PUBLISHED', emoji: '⚽', hue: 14,
    ticketTypes: [
      { id: 'tt1', name: 'Tribune Officielle', priceTnd: 60, totalSeats: 1200, soldSeats: 1118, maxPerOrder: 4 },
      { id: 'tt2', name: 'Tribune Couverte', priceTnd: 35, totalSeats: 8000, soldSeats: 6240, maxPerOrder: 6 },
      { id: 'tt3', name: 'Tribune Populaire', priceTnd: 15, totalSeats: 18000, soldSeats: 14880, maxPerOrder: 8 },
    ],
  },
  {
    id: 'evt_carthage',
    slug: 'festival-carthage-2026',
    title: 'Festival International de Carthage',
    category: 'CULTURE', subCategory: "Musique · Soirée d'ouverture",
    venueName: 'Théâtre Romain de Carthage', venueAddress: 'Carthage, Tunis', city: 'Carthage',
    startsAt: d(11, 21, 0), endsAt: d(11, 23, 30),
    saleStartsAt: d(-12), saleEndsAt: d(11, 20, 0),
    status: 'PUBLISHED', emoji: '🎭', hue: 280,
    ticketTypes: [
      { id: 'tt4', name: 'Carré Or', priceTnd: 120, totalSeats: 400, soldSeats: 372, maxPerOrder: 4 },
      { id: 'tt5', name: 'Catégorie 1', priceTnd: 80, totalSeats: 1500, soldSeats: 1190, maxPerOrder: 6 },
      { id: 'tt6', name: 'Catégorie 2', priceTnd: 45, totalSeats: 3200, soldSeats: 2104, maxPerOrder: 6 },
    ],
  },
  {
    id: 'evt_saber',
    slug: 'concert-saber-rebai',
    title: 'Saber Rebaï — En Concert',
    category: 'CULTURE', subCategory: 'Concert · Variété',
    venueName: "Cité de la Culture — Salle de l'Opéra", venueAddress: 'Av. Mohamed V, Tunis', city: 'Tunis',
    startsAt: d(18, 21, 0), endsAt: d(18, 23, 0),
    saleStartsAt: d(-6), saleEndsAt: d(18, 20, 0),
    status: 'PUBLISHED', emoji: '🎤', hue: 330,
    ticketTypes: [
      { id: 'tt7', name: 'VIP', priceTnd: 150, totalSeats: 200, soldSeats: 96, maxPerOrder: 4 },
      { id: 'tt8', name: 'Orchestre', priceTnd: 90, totalSeats: 700, soldSeats: 318, maxPerOrder: 6 },
      { id: 'tt9', name: 'Balcon', priceTnd: 50, totalSeats: 900, soldSeats: 240, maxPerOrder: 6 },
    ],
  },
  {
    id: 'evt_ca_css',
    slug: 'club-africain-css-2026',
    title: 'Club Africain — CS Sfaxien',
    category: 'SPORT', subCategory: 'Football · Ligue 1',
    venueName: "Stade Olympique d'El Menzah", venueAddress: 'El Menzah, Tunis', city: 'Tunis',
    startsAt: d(7, 17, 30), endsAt: d(7, 19, 30),
    saleStartsAt: d(-9), saleEndsAt: d(7, 16, 0),
    status: 'PUBLISHED', emoji: '⚽', hue: 210,
    ticketTypes: [
      { id: 'tt10', name: 'Tribune VIP', priceTnd: 50, totalSeats: 900, soldSeats: 612, maxPerOrder: 4 },
      { id: 'tt11', name: 'Tribune Couverte', priceTnd: 25, totalSeats: 12000, soldSeats: 5210, maxPerOrder: 6 },
      { id: 'tt12', name: 'Virage', priceTnd: 12, totalSeats: 16000, soldSeats: 9870, maxPerOrder: 8 },
    ],
  },
  {
    id: 'evt_hammamet',
    slug: 'festival-hammamet-2026',
    title: 'Festival International de Hammamet',
    category: 'CULTURE', subCategory: 'Théâtre · Création',
    venueName: 'Théâtre de Plein Air', venueAddress: 'Centre Culturel, Hammamet', city: 'Hammamet',
    startsAt: d(25, 21, 30), endsAt: d(25, 23, 30),
    saleStartsAt: d(2), saleEndsAt: d(25, 20, 0),
    status: 'DRAFT', emoji: '🎭', hue: 168,
    ticketTypes: [
      { id: 'tt13', name: 'Catégorie 1', priceTnd: 70, totalSeats: 600, soldSeats: 0, maxPerOrder: 6 },
      { id: 'tt14', name: 'Catégorie 2', priceTnd: 40, totalSeats: 1400, soldSeats: 0, maxPerOrder: 6 },
    ],
  },
  {
    id: 'evt_basket',
    slug: 'open-basket-tunis-2026',
    title: 'Open de Basket — Final Four',
    category: 'SPORT', subCategory: 'Basketball · Playoffs',
    venueName: "Palais des Sports d'El Menzah", venueAddress: 'El Menzah, Tunis', city: 'Tunis',
    startsAt: d(-3, 18, 0), endsAt: d(-3, 20, 0),
    saleStartsAt: d(-25), saleEndsAt: d(-3, 17, 0),
    status: 'COMPLETED', emoji: '🏀', hue: 30,
    ticketTypes: [
      { id: 'tt15', name: 'Parterre', priceTnd: 40, totalSeats: 500, soldSeats: 500, maxPerOrder: 4 },
      { id: 'tt16', name: 'Gradins', priceTnd: 18, totalSeats: 3500, soldSeats: 3120, maxPerOrder: 6 },
    ],
  },
  {
    id: 'evt_jcc',
    slug: 'jcc-2026-ouverture',
    title: "JCC 2026 — Soirée d'Ouverture",
    category: 'CULTURE', subCategory: 'Cinéma · Gala',
    venueName: 'Cité de la Culture — Salle Taoufik', venueAddress: 'Av. Mohamed V, Tunis', city: 'Tunis',
    startsAt: d(40, 19, 0), endsAt: d(40, 22, 0),
    saleStartsAt: d(15), saleEndsAt: d(40, 18, 0),
    status: 'CANCELLED', emoji: '🎬', hue: 250,
    ticketTypes: [
      { id: 'tt17', name: 'Tapis Rouge', priceTnd: 100, totalSeats: 300, soldSeats: 41, maxPerOrder: 2 },
    ],
  },
];

events.forEach((e) => {
  const tot = e.ticketTypes.reduce((s, t) => s + t.totalSeats, 0);
  const sold = e.ticketTypes.reduce((s, t) => s + t.soldSeats, 0);
  const rev = e.ticketTypes.reduce((s, t) => s + t.soldSeats * t.priceTnd, 0);
  e.totalSeats = tot;
  e.soldSeats = sold;
  e.revenueTnd = rev;
  e.sellThrough = tot ? sold / tot : 0;
});

const users = [
  { id: 'u1',  firstName: 'Mohamed', lastName: 'Ben Ali',    email: 'm.benali@gmail.com',         phone: '+21698123456', role: 'CUSTOMER', isActive: true,  emailVerified: true,  createdAt: d(-210), orders: 7, spentTnd: 540 },
  { id: 'u2',  firstName: 'Sarra',   lastName: 'Bouazizi',   email: 'sarra.bouazizi@outlook.com', phone: '+21655998877', role: 'CUSTOMER', isActive: true,  emailVerified: true,  createdAt: d(-180), orders: 4, spentTnd: 320 },
  { id: 'u3',  firstName: 'Youssef', lastName: 'Gharbi',     email: 'youssef.gharbi@gmail.com',   phone: '+21622445566', role: 'AGENT',    isActive: true,  emailVerified: true,  createdAt: d(-150), orders: 0, spentTnd: 0 },
  { id: 'u4',  firstName: 'Fatma',   lastName: 'Jelassi',    email: 'f.jelassi@yahoo.fr',         phone: '+21629887766', role: 'CUSTOMER', isActive: true,  emailVerified: false, createdAt: d(-95),  orders: 2, spentTnd: 130 },
  { id: 'u5',  firstName: 'Khaled',  lastName: 'Mansour',    email: 'khaled.mansour@gmail.com',   phone: '+21652113344', role: 'ADMIN',    isActive: true,  emailVerified: true,  createdAt: d(-320), orders: 0, spentTnd: 0 },
  { id: 'u6',  firstName: 'Ines',    lastName: 'Khelifi',    email: 'ines.khelifi@gmail.com',     phone: '+21698776655', role: 'CUSTOMER', isActive: false, emailVerified: true,  createdAt: d(-60),  orders: 1, spentTnd: 45 },
  { id: 'u7',  firstName: 'Ahmed',   lastName: 'Saidi',      email: 'ahmed.saidi@gmail.com',      phone: '+21623998811', role: 'AGENT',    isActive: true,  emailVerified: true,  createdAt: d(-140), orders: 0, spentTnd: 0 },
  { id: 'u8',  firstName: 'Nour',    lastName: 'Trabelsi',   email: 'nour.trabelsi@gmail.com',    phone: '+21655443322', role: 'CUSTOMER', isActive: true,  emailVerified: true,  createdAt: d(-45),  orders: 6, spentTnd: 615 },
  { id: 'u9',  firstName: 'Skander', lastName: 'Hamdi',      email: 's.hamdi@gmail.com',          phone: '+21620114455', role: 'CUSTOMER', isActive: true,  emailVerified: true,  createdAt: d(-30),  orders: 3, spentTnd: 270 },
  { id: 'u10', firstName: 'Rim',     lastName: 'Chaabane',   email: 'rim.chaabane@gmail.com',     phone: '+21629001122', role: 'CUSTOMER', isActive: true,  emailVerified: false, createdAt: d(-12),  orders: 1, spentTnd: 90 },
  { id: 'u11', firstName: 'Bilel',   lastName: 'Ferchichi',  email: 'bilel.ferchichi@gmail.com',  phone: '+21652887700', role: 'CUSTOMER', isActive: false, emailVerified: true,  createdAt: d(-8),   orders: 0, spentTnd: 0 },
  { id: 'u12', firstName: 'Mariem',  lastName: 'Ayari',      email: 'mariem.ayari@gmail.com',     phone: '+21698334411', role: 'CUSTOMER', isActive: true,  emailVerified: true,  createdAt: d(-4),   orders: 2, spentTnd: 160 },
];

const orders = [
  { id: 'PSN-7F3A21', userId: 'u1',  user: 'Mohamed Ben Ali', eventId: 'evt_esp_eto',   event: 'Espérance ST — Étoile du Sahel',    items: '2× Tribune Couverte',  qty: 2, totalTnd: 70,  feeTnd: 2.1,  status: 'PAID',     provider: 'clictopay', providerRef: 'CT-994120', createdAt: d(-1, 14, 12) },
  { id: 'PSN-7F3B08', userId: 'u8',  user: 'Nour Trabelsi',   eventId: 'evt_carthage',  event: 'Festival de Carthage',              items: '2× Carré Or',          qty: 2, totalTnd: 240, feeTnd: 7.2,  status: 'PAID',     provider: 'clictopay', providerRef: 'CT-994121', createdAt: d(-1, 12, 40) },
  { id: 'PSN-7F3C55', userId: 'u4',  user: 'Fatma Jelassi',   eventId: 'evt_saber',     event: 'Saber Rebaï — Concert',             items: '1× VIP',               qty: 1, totalTnd: 150, feeTnd: 4.5,  status: 'PENDING',  provider: 'flouci',    providerRef: '—',         createdAt: d(0,  10, 5) },
  { id: 'PSN-7F3D12', userId: 'u9',  user: 'Skander Hamdi',   eventId: 'evt_ca_css',    event: 'Club Africain — CS Sfaxien',        items: '4× Virage',            qty: 4, totalTnd: 48,  feeTnd: 1.44, status: 'PAID',     provider: 'clictopay', providerRef: 'CT-994118', createdAt: d(-1, 9, 22) },
  { id: 'PSN-7F2E90', userId: 'u2',  user: 'Sarra Bouazizi',  eventId: 'evt_carthage',  event: 'Festival de Carthage',              items: '3× Catégorie 2',       qty: 3, totalTnd: 135, feeTnd: 4.05, status: 'REFUNDED', provider: 'clictopay', providerRef: 'CT-993004', createdAt: d(-3, 16, 0), refundedAt: d(-2, 11, 0) },
  { id: 'PSN-7F2F31', userId: 'u10', user: 'Rim Chaabane',    eventId: 'evt_esp_eto',   event: 'Espérance ST — Étoile du Sahel',    items: '6× Tribune Populaire', qty: 6, totalTnd: 90,  feeTnd: 2.7,  status: 'PAID',     provider: 'flouci',    providerRef: 'FL-7781',   createdAt: d(-2, 19, 45) },
  { id: 'PSN-7F30A7', userId: 'u12', user: 'Mariem Ayari',    eventId: 'evt_saber',     event: 'Saber Rebaï — Concert',             items: '2× Balcon',            qty: 2, totalTnd: 100, feeTnd: 3,    status: 'FAILED',   provider: 'flouci',    providerRef: 'FL-7782',   createdAt: d(0,  8, 30) },
  { id: 'PSN-7F3110', userId: 'u1',  user: 'Mohamed Ben Ali', eventId: 'evt_ca_css',    event: 'Club Africain — CS Sfaxien',        items: '2× Tribune VIP',       qty: 2, totalTnd: 100, feeTnd: 3,    status: 'PAID',     provider: 'clictopay', providerRef: 'CT-994100', createdAt: d(-1, 7, 10) },
  { id: 'PSN-7F2D44', userId: 'u6',  user: 'Ines Khelifi',    eventId: 'evt_basket',    event: 'Open de Basket — Final Four',       items: '1× Parterre',          qty: 1, totalTnd: 40,  feeTnd: 1.2,  status: 'PAID',     provider: 'clictopay', providerRef: 'CT-991002', createdAt: d(-5, 13, 0) },
  { id: 'PSN-7F3201', userId: 'u8',  user: 'Nour Trabelsi',   eventId: 'evt_esp_eto',   event: 'Espérance ST — Étoile du Sahel',    items: '1× Tribune Officielle',qty: 1, totalTnd: 60,  feeTnd: 1.8,  status: 'PAID',     provider: 'clictopay', providerRef: 'CT-994090', createdAt: d(-2, 20, 5) },
  { id: 'PSN-7F3302', userId: 'u9',  user: 'Skander Hamdi',   eventId: 'evt_carthage',  event: 'Festival de Carthage',              items: '2× Catégorie 1',       qty: 2, totalTnd: 160, feeTnd: 4.8,  status: 'CANCELLED',provider: 'flouci',    providerRef: 'FL-7700',   createdAt: d(-4, 11, 30) },
  { id: 'PSN-7F3403', userId: 'u2',  user: 'Sarra Bouazizi',  eventId: 'evt_saber',     event: 'Saber Rebaï — Concert',             items: '1× Orchestre',         qty: 1, totalTnd: 90,  feeTnd: 2.7,  status: 'PAID',     provider: 'clictopay', providerRef: 'CT-994075', createdAt: d(-1, 18, 50) },
];

const promos = [
  { id: 'p1', code: 'CARTHAGE25',  discountPercent: 25, maxUses: 500,  usedCount: 312,  eventId: 'evt_carthage', event: 'Festival de Carthage',               validFrom: d(-12), validUntil: d(11),  isActive: true },
  { id: 'p2', code: 'DERBY10',     discountPercent: 10, maxUses: 2000, usedCount: 1840, eventId: 'evt_esp_eto',  event: 'Espérance ST — Étoile du Sahel',     validFrom: d(-20), validUntil: d(4),   isActive: true },
  { id: 'p3', code: 'BIENVENUE',   discountPercent: 15, maxUses: null, usedCount: 4106, eventId: null,           event: 'Toutes les soirées',                 validFrom: d(-90), validUntil: d(120), isActive: true },
  { id: 'p4', code: 'SABER20',     discountPercent: 20, maxUses: 300,  usedCount: 88,   eventId: 'evt_saber',   event: 'Saber Rebaï — Concert',              validFrom: d(-6),  validUntil: d(18),  isActive: true },
  { id: 'p5', code: 'JCCVIP',      discountPercent: 30, maxUses: 100,  usedCount: 12,   eventId: 'evt_jcc',     event: 'JCC 2026',                           validFrom: d(15),  validUntil: d(40),  isActive: false },
  { id: 'p6', code: 'RAMADAN50',   discountPercent: 50, maxUses: 1000, usedCount: 1000, eventId: null,          event: 'Toutes les soirées',                 validFrom: d(-120),validUntil: d(-30), isActive: false },
];

const revenueByDay = [18400, 16200, 21000, 19800, 24500, 31200, 28900, 26100, 22400, 29800, 34100, 30200, 38900, 41250];
const ticketsByDay = [410, 372, 488, 451, 560, 712, 660, 598, 512, 681, 779, 690, 889, 942];
const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai'];

const salesByCity = [
  { city: 'Tunis',    tnd: 412000 },
  { city: 'Radès',    tnd: 286000 },
  { city: 'Carthage', tnd: 198400 },
  { city: 'Sousse',   tnd: 96200 },
  { city: 'Sfax',     tnd: 72100 },
  { city: 'Hammamet', tnd: 54300 },
];

const activity = [
  { kind: 'order',   text: 'Nouvelle commande PSN-7F3A21 — 2× Tribune Couverte', meta: 'il y a 4 min',  accent: true },
  { kind: 'refund',  text: 'Remboursement traité — PSN-7F2E90 (135.000 DT)',      meta: 'il y a 22 min' },
  { kind: 'publish', text: 'Événement publié — Saber Rebaï En Concert',            meta: 'il y a 1 h' },
  { kind: 'user',    text: 'Nouvel agent activé — Ahmed Saidi',                    meta: 'il y a 3 h' },
  { kind: 'promo',   text: 'Code promo CARTHAGE25 — 312 utilisations',             meta: 'il y a 5 h' },
  { kind: 'scan',    text: '2 410 entrées validées — Open de Basket',              meta: 'hier' },
];

const DATA = { CITIES, events, users, orders, promos, revenueByDay, ticketsByDay, salesByCity, activity, months, now };

export default DATA;
