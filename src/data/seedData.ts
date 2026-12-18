import {
  CategoryRecord,
  ClientRecord,
  CustomerOrderRecord,
  DesignRecord,
  PaymentRecord,
  ProductRecord,
  WorkOrderRecord,
  CartItemRecord,
  WishlistItemRecord,
} from '../types/tracker';

export const IMG_LIVING = '/src/assets/images/hero_living_room_1797597910180.jpg';
export const IMG_BEDROOM = '/src/assets/images/design_bedroom_suite_1797597911140.jpg';
export const IMG_KITCHEN = '/src/assets/images/design_kitchen_atelier_1797597909786.jpg';
export const IMG_CHAIR = '/src/assets/images/product_lounge_chair_1797597912101.jpg';
export const IMG_PENDANT = '/src/assets/images/product_brass_pendant_1797597911615.jpg';

export const INITIAL_CATEGORIES: CategoryRecord[] = [
  { id: 1, name: 'Living Room', description: 'Architectural lounge layouts, hearths, and bespoke seating arrangements.', active: true },
  { id: 2, name: 'Bedroom', description: 'Restorative primary suites with acoustic timber paneling and linen textiles.', active: true },
  { id: 3, name: 'Kitchen', description: 'Sculptural stone islands, quarter-sawn millwork, and integrated lighting.', active: true },
  { id: 4, name: 'Dining Room', description: 'Gather-focused dining spaces with solid wood tables and ambient pendants.', active: true },
  { id: 5, name: 'Office Interiors', description: 'Quiet executive studies and ergonomic architectural workspaces.', active: true },
  { id: 6, name: 'Luxury Interiors', description: 'Turnkey residential concepts blending limestone, walnut, and aged brass.', active: true },
];

export const INITIAL_CLIENTS: ClientRecord[] = [
  {
    id: 1,
    fullName: 'Ananya Sharma',
    email: 'ananya.sharma@example.com',
    phone: '+91 98201 44510',
    password: 'Client@123',
    address: '402 Ivory Residences, Bandra West, Mumbai 400050',
    status: 'Active',
    createdAt: '2026-11-28',
  },
  {
    id: 2,
    fullName: 'Rohan Deshmukh',
    email: 'rohan.deshmukh@example.com',
    phone: '+91 98190 32109',
    password: 'Client@123',
    address: '18 Palm Grove Villas, Koregaon Park, Pune 411001',
    status: 'Active',
    createdAt: '2026-12-04',
  },
  {
    id: 3,
    fullName: 'Claire Bennett',
    email: 'claire.bennett@example.com',
    phone: '+1 415 555 0194',
    password: 'Client@123',
    address: '742 Presidio Terrace, San Francisco, CA 94118',
    status: 'Active',
    createdAt: '2026-11-15',
  },
];

export const INITIAL_DESIGNS: DesignRecord[] = [
  {
    id: 1,
    categoryId: 1,
    name: 'Warm Limestone Pavilion Living',
    description: 'Sun-drenched living room concept featuring limewashed walls, travertine fireplace surround, low-profile ivory bouclé seating, and custom walnut joinery.',
    imageUrl: IMG_LIVING,
    price: 714000,
    available: true,
    dateAdded: '2026-11-20',
  },
  {
    id: 2,
    categoryId: 2,
    name: 'Fluted White Oak Primary Suite',
    description: 'Serene master bedroom design with full-height fluted oak headboard wall, upholstered Belgian linen bed frame, and aged brass wall sconces.',
    imageUrl: IMG_BEDROOM,
    price: 578000,
    available: true,
    dateAdded: '2026-11-24',
  },
  {
    id: 3,
    categoryId: 3,
    name: 'Honed Travertine Atelier Kitchen',
    description: 'Monolithic waterfall travertine island paired with quarter-sawn white oak cabinetry, concealed appliances, and unlacquered brass hardware.',
    imageUrl: IMG_KITCHEN,
    price: 1062500,
    available: true,
    dateAdded: '2026-12-01',
  },
  {
    id: 4,
    categoryId: 6,
    name: 'Ivory Gallery Lounge Concept',
    description: 'Turnkey modern sanctuary combining natural oak floors, sculptural seating, and warm indirect architectural lighting.',
    imageUrl: IMG_LIVING,
    price: 816000,
    available: true,
    dateAdded: '2026-12-09',
  },
];

export const INITIAL_PRODUCTS: ProductRecord[] = [
  {
    id: 1,
    categoryId: 1,
    name: 'Solstice Bouclé & Walnut Lounge Chair',
    description: 'Hand-carved solid American walnut frame upholstered in heavyweight ivory Belgian bouclé with matching ottoman.',
    imageUrl: IMG_CHAIR,
    price: 123250,
    stockQuantity: 12,
    available: true,
  },
  {
    id: 2,
    categoryId: 4,
    name: 'Aurelia Carved Alabaster Dome Pendant',
    description: 'Translucent Spanish alabaster dome suspended from a brushed aged-brass stem for warm ambient dining illumination.',
    imageUrl: IMG_PENDANT,
    price: 57800,
    stockQuantity: 18,
    available: true,
  },
  {
    id: 3,
    categoryId: 2,
    name: 'Fluted Oak Floating Nightstand',
    description: 'Quarter-sawn white oak bedside table with soft-close concealed drawer and natural matte oil finish.',
    imageUrl: IMG_BEDROOM,
    price: 45900,
    stockQuantity: 9,
    available: true,
  },
  {
    id: 4,
    categoryId: 3,
    name: 'Unlacquered Brass Architectural Faucet',
    description: 'Solid machined brass gooseneck kitchen mixer designed to develop a rich living patina over time.',
    imageUrl: IMG_KITCHEN,
    price: 41650,
    stockQuantity: 15,
    available: true,
  },
];

export const INITIAL_ORDERS: CustomerOrderRecord[] = [
  {
    id: 1,
    orderNumber: 'ORD-2026-1001',
    clientId: 1,
    orderDate: '2026-12-06',
    totalAmount: 837250,
    deliveryAddress: '402 Ivory Residences, Bandra West, Mumbai 400050',
    contactPhone: '+91 98201 44510',
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Paid',
    orderStatus: 'Processing',
    notes: 'Coordinate elevator reservation with building concierge.',
    items: [
      { itemType: 'DESIGN', itemId: 1, itemName: 'Warm Limestone Pavilion Living', quantity: 1, unitPrice: 714000, lineTotal: 714000 },
      { itemType: 'PRODUCT', itemId: 1, itemName: 'Solstice Bouclé & Walnut Lounge Chair', quantity: 1, unitPrice: 123250, lineTotal: 123250 },
    ],
  },
  {
    id: 2,
    orderNumber: 'ORD-2026-1002',
    clientId: 2,
    orderDate: '2026-12-13',
    totalAmount: 1120300,
    deliveryAddress: '18 Palm Grove Villas, Koregaon Park, Pune 411001',
    contactPhone: '+91 98190 32109',
    paymentMethod: 'Pay Later',
    paymentStatus: 'Pending',
    orderStatus: 'Confirmed',
    notes: 'Site measurement scheduled prior to stone fabrication.',
    items: [
      { itemType: 'DESIGN', itemId: 3, itemName: 'Honed Travertine Atelier Kitchen', quantity: 1, unitPrice: 1062500, lineTotal: 1062500 },
      { itemType: 'PRODUCT', itemId: 2, itemName: 'Aurelia Carved Alabaster Dome Pendant', quantity: 1, unitPrice: 57800, lineTotal: 57800 },
    ],
  },
  {
    id: 3,
    orderNumber: 'ORD-2026-1003',
    clientId: 3,
    orderDate: '2026-11-23',
    totalAmount: 123250,
    deliveryAddress: '742 Presidio Terrace, San Francisco, CA 94118',
    contactPhone: '+1 415 555 0194',
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Paid',
    orderStatus: 'Delivered',
    notes: 'Delivered and inspected on site.',
    items: [
      { itemType: 'PRODUCT', itemId: 1, itemName: 'Solstice Bouclé & Walnut Lounge Chair', quantity: 1, unitPrice: 123250, lineTotal: 123250 },
    ],
  },
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 1,
    orderId: 1,
    orderNumber: 'ORD-2026-1001',
    clientId: 1,
    amount: 837250,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Paid',
    transactionRef: 'COD-REC-88412',
    paymentDate: '2026-12-06',
    notes: 'Settled upon design kickoff & chair delivery.',
  },
  {
    id: 2,
    orderId: 2,
    orderNumber: 'ORD-2026-1002',
    clientId: 2,
    amount: 1120300,
    paymentMethod: 'Pay Later',
    paymentStatus: 'Pending',
    transactionRef: 'INV-2026-1002',
    paymentDate: '2026-12-13',
    notes: 'Net-15 invoice due upon millwork sign-off.',
  },
  {
    id: 3,
    orderId: 3,
    orderNumber: 'ORD-2026-1003',
    clientId: 3,
    amount: 123250,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Paid',
    transactionRef: 'COD-REC-88104',
    paymentDate: '2026-11-23',
    notes: 'Paid in full on delivery.',
  },
];

export const INITIAL_WORK_ORDERS: WorkOrderRecord[] = [
  {
    id: 1,
    workOrderCode: 'WO-2026-014',
    clientId: 1,
    orderId: 1,
    projectName: 'Bandra West Limestone Living Execution',
    projectDescription: 'Full architectural limewash finish, travertine hearth installation, custom walnut coffee table placement, and bouclé lounge styling.',
    assignedMember: 'Arjun Mehta (Lead Interior Architect)',
    startDate: '2026-12-08',
    expectedCompletionDate: '2027-01-10',
    actualCompletionDate: '',
    workStatus: 'In Progress',
    progressPercentage: 65,
    internalNotes: 'Vendor margin verified; travertine slab batch #44 reserved.',
    updates: [
      {
        id: 3,
        progressPercentage: 65,
        statusSnapshot: 'In Progress',
        clientVisibleNote: 'Hearth installation complete; custom walnut table and lounge chair scheduled for final styling.',
        updatedBy: 'Arjun Mehta',
        createdAt: '2026-12-16',
      },
      {
        id: 2,
        progressPercentage: 45,
        statusSnapshot: 'In Progress',
        clientVisibleNote: 'Travertine hearth blocks delivered and dry-fitted in living room.',
        updatedBy: 'Arjun Mehta',
        createdAt: '2026-12-12',
      },
      {
        id: 1,
        progressPercentage: 25,
        statusSnapshot: 'In Progress',
        clientVisibleNote: 'On-site wall preparation and natural limewash base coat completed.',
        updatedBy: 'Arjun Mehta',
        createdAt: '2026-12-09',
      },
    ],
  },
  {
    id: 2,
    workOrderCode: 'WO-2026-015',
    clientId: 2,
    orderId: 2,
    projectName: 'Koregaon Park Travertine Kitchen Remodel',
    projectDescription: 'Stone slab templating, quarter-sawn oak cabinetry installation, electrical rough-in for alabaster pendants, and brass plumbing.',
    assignedMember: 'Neha Verma (Senior Project Engineer)',
    startDate: '2026-12-20',
    expectedCompletionDate: '2027-01-28',
    actualCompletionDate: '',
    workStatus: 'Not Started',
    progressPercentage: 10,
    internalNotes: 'Awaiting final plumbing riser inspection before cabinet cut.',
    updates: [
      {
        id: 4,
        progressPercentage: 10,
        statusSnapshot: 'Not Started',
        clientVisibleNote: 'Initial site measurements verified and architectural drawings approved for fabrication.',
        updatedBy: 'Neha Verma',
        createdAt: '2026-12-15',
      },
    ],
  },
];

export const INITIAL_CART: CartItemRecord[] = [
  { id: 1, clientId: 1, itemType: 'PRODUCT', itemId: 3, quantity: 2 },
];

export const INITIAL_WISHLIST: WishlistItemRecord[] = [
  { id: 1, clientId: 1, itemType: 'DESIGN', itemId: 2 },
  { id: 2, clientId: 1, itemType: 'PRODUCT', itemId: 2 },
];
