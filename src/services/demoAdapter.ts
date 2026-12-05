import { CATEGORIES, DEMO_PRODUCTS } from '@/data/catalog';
import { DEMO_REVIEWS } from '@/data/reviews';
import { telemetry } from '@/instrumentation/telemetry';
import type {
  CreateOrderRequest,
  InventoryCheckResponse,
  Order,
  OrderStatus,
  OrderTimelineEvent,
  PaginatedResponse,
  Product,
  ProductQueryParams,
  ProductReview,
  SimulatedPaymentRequest,
  SimulatedPaymentResponse,
  SupportTicketRequest,
  SupportTicketResponse,
} from '@/types';

const DEMO_ORDERS_KEY = 'nexora_demo_orders_v1';
const DEMO_TICKETS_KEY = 'nexora_demo_tickets_v1';

const SEEDED_DEMO_ORDERS: Order[] = [
  {
    id: 'ord-demo-9042',
    orderNumber: 'NX-2026-904218',
    userId: 'demo-user-01',
    customerName: 'Alex Mercer',
    customerEmail: 'alex.mercer@nexora-demo.local',
    shippingAddress: {
      id: 'addr-1',
      label: 'Primary Residence',
      fullName: 'Alex Mercer',
      phone: '+1 (206) 555-0194',
      line1: '410 Terry Ave N, Suite 402',
      city: 'Seattle',
      state: 'WA',
      postalCode: '98109',
      country: 'United States',
      isDefault: true,
    },
    items: [
      {
        productId: 'nx-elec-001',
        sku: 'NX-ANC-900',
        title: 'AetherSound Studio Pro Wireless ANC Headphones',
        image: DEMO_PRODUCTS[0].images[0],
        unitPrice: 279.0,
        quantity: 1,
        lineTotal: 279.0,
      },
      {
        productId: 'nx-book-001',
        sku: 'NX-BOK-SYS',
        title: 'Designing Resilient Distributed Systems (2nd Edition, Hardcover)',
        image: DEMO_PRODUCTS[13].images[0],
        unitPrice: 48.0,
        quantity: 1,
        lineTotal: 48.0,
      },
    ],
    totals: {
      itemCount: 2,
      subtotal: 327.0,
      discountTotal: 81.99,
      deliveryFee: 0,
      taxAmount: 26.16,
      grandTotal: 353.16,
    },
    paymentMethod: 'SIMULATED_CARD',
    paymentTransactionId: 'SIM-TXN-884120A',
    currentStatus: 'OUT_FOR_DELIVERY',
    estimatedDeliveryDate: 'Today by 8:00 PM',
    trackingNumber: 'NXTRK994820114US',
    carrier: 'NEXORA Express Logistics',
    createdAt: '2026-12-03T14:12:00Z',
    updatedAt: '2026-12-06T01:30:00Z',
    timeline: [
      {
        status: 'ORDER_PLACED',
        label: 'Order Placed',
        description: 'Order received by NEXORA Commerce.',
        timestamp: '2026-12-03T14:12:00Z',
        location: 'Online Storefront',
      },
      {
        status: 'PAYMENT_CONFIRMED',
        label: 'Payment Confirmed',
        description: 'Simulated card authorization approved (SIM-TXN-884120A).',
        timestamp: '2026-12-03T14:12:18Z',
        location: 'Payment Gateway',
      },
      {
        status: 'PROCESSING',
        label: 'Processing',
        description: 'Inventory reserved at Seattle Fulfillment Center.',
        timestamp: '2026-12-03T15:05:00Z',
        location: 'Seattle, WA',
      },
      {
        status: 'PACKED',
        label: 'Packed',
        description: 'Items inspected, sealed, and labeled for dispatch.',
        timestamp: '2026-12-04T08:40:00Z',
        location: 'Seattle, WA',
      },
      {
        status: 'SHIPPED',
        label: 'Shipped',
        description: 'Handed over to NEXORA Express Logistics.',
        timestamp: '2026-12-04T17:20:00Z',
        location: 'Kent Sortation Hub, WA',
      },
      {
        status: 'OUT_FOR_DELIVERY',
        label: 'Out for Delivery',
        description: 'Courier is en route to 410 Terry Ave N, Seattle.',
        timestamp: '2026-12-06T01:30:00Z',
        location: 'Seattle Metro Route #14',
      },
    ],
  },
];

function delay(ms = 120): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readStoredOrders(): Order[] {
  try {
    const raw = window.localStorage.getItem(DEMO_ORDERS_KEY);
    if (!raw) {
      window.localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(SEEDED_DEMO_ORDERS));
      return SEEDED_DEMO_ORDERS;
    }
    return JSON.parse(raw) as Order[];
  } catch {
    return SEEDED_DEMO_ORDERS;
  }
}

function saveStoredOrders(orders: Order[]): void {
  try {
    window.localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage errors
  }
}

export const demoAdapter = {
  async queryProducts(params: ProductQueryParams): Promise<PaginatedResponse<Product>> {
    await delay(90);
    let filtered = [...DEMO_PRODUCTS];

    if (params.category && params.category !== 'all') {
      filtered = filtered.filter((p) => p.category === params.category);
    }

    if (params.tag) {
      filtered = filtered.filter((p) => p.tags.includes(params.tag!));
    }

    if (params.query && params.query.trim()) {
      const q = params.query.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    const availableBrands = Array.from(new Set(filtered.map((p) => p.brand))).sort();

    if (params.brands && params.brands.length > 0) {
      filtered = filtered.filter((p) => params.brands!.includes(p.brand));
    }

    if (typeof params.minPrice === 'number') {
      filtered = filtered.filter((p) => p.price >= params.minPrice!);
    }

    if (typeof params.maxPrice === 'number') {
      filtered = filtered.filter((p) => p.price <= params.maxPrice!);
    }

    if (typeof params.minRating === 'number') {
      filtered = filtered.filter((p) => p.rating >= params.minRating!);
    }

    if (params.inStockOnly) {
      filtered = filtered.filter((p) => p.stockStatus !== 'out_of_stock' && p.stockQuantity > 0);
    }

    switch (params.sort) {
      case 'price_asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating_desc':
        filtered.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        break;
    }

    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.max(1, params.pageSize ?? 12);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const startIndex = (page - 1) * pageSize;
    const items = filtered.slice(startIndex, startIndex + pageSize);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages,
      availableBrands,
    };
  },

  async getProductById(id: string): Promise<Product | null> {
    await delay(60);
    return DEMO_PRODUCTS.find((p) => p.id === id) ?? null;
  },

  async getProductReviews(productId: string): Promise<ProductReview[]> {
    await delay(50);
    const exact = DEMO_REVIEWS.filter((r) => r.productId === productId);
    if (exact.length > 0) return exact;
    return [
      {
        id: `rev-gen-${productId}`,
        productId,
        authorName: 'Jordan Lee',
        rating: 5,
        title: 'Solid build quality and fast NEXORA delivery',
        comment:
          'Arrived ahead of schedule in protective packaging. Matches the technical specifications accurately.',
        verifiedPurchase: true,
        helpfulCount: 14,
        createdAt: '2026-11-15T10:00:00Z',
      },
    ];
  },

  async getCategories() {
    await delay(40);
    return CATEGORIES;
  },

  async checkInventory(productId: string): Promise<InventoryCheckResponse> {
    await delay(40);
    const product = DEMO_PRODUCTS.find((p) => p.id === productId);
    if (!product) {
      return {
        productId,
        available: false,
        stockQuantity: 0,
        stockStatus: 'out_of_stock',
      };
    }
    return {
      productId,
      available: product.stockQuantity > 0,
      stockQuantity: product.stockQuantity,
      stockStatus: product.stockStatus,
    };
  },

  async processSimulatedPayment(req: SimulatedPaymentRequest): Promise<SimulatedPaymentResponse> {
    await delay(350);
    const now = new Date().toISOString();

    if (req.method === 'SIMULATED_CARD') {
      if (req.testCardLast4 === '0002') {
        telemetry.trackCheckoutFailure('payment', 'Simulated card declined (test card 0002)', req.amount);
        return {
          transactionId: `SIM-FAIL-${Date.now().toString(36).toUpperCase()}`,
          status: 'FAILED',
          method: req.method,
          amount: req.amount,
          processedAt: now,
          failureReason: 'Simulated decline: Test card ending in 0002 triggers deterministic decline.',
          simulationNotice: 'DEMO ADAPTER SIMULATION — No real payment network contacted.',
        };
      }
      return {
        transactionId: `SIM-CARD-${Date.now().toString(36).toUpperCase()}`,
        status: 'SUCCEEDED',
        method: req.method,
        amount: req.amount,
        processedAt: now,
        simulationNotice: 'DEMO ADAPTER SIMULATION — Test card authorized synthetically.',
      };
    }

    if (req.method === 'SIMULATED_UPI') {
      if (req.testUpiId?.toLowerCase().includes('fail')) {
        telemetry.trackCheckoutFailure('payment', 'Simulated UPI rejection', req.amount);
        return {
          transactionId: `SIM-UPI-FAIL-${Date.now().toString(36).toUpperCase()}`,
          status: 'FAILED',
          method: req.method,
          amount: req.amount,
          processedAt: now,
          failureReason: 'Simulated UPI authorization rejected for test VPA.',
          simulationNotice: 'DEMO ADAPTER SIMULATION — No real UPI rails contacted.',
        };
      }
      return {
        transactionId: `SIM-UPI-${Date.now().toString(36).toUpperCase()}`,
        status: 'SUCCEEDED',
        method: req.method,
        amount: req.amount,
        processedAt: now,
        simulationNotice: 'DEMO ADAPTER SIMULATION — Test UPI collect approved.',
      };
    }

    return {
      transactionId: `SIM-COD-${Date.now().toString(36).toUpperCase()}`,
      status: 'PENDING_COD',
      method: 'CASH_ON_DELIVERY',
      amount: req.amount,
      processedAt: now,
      simulationNotice: 'DEMO ADAPTER SIMULATION — Cash on Delivery scheduled.',
    };
  },

  async createOrder(req: CreateOrderRequest): Promise<Order> {
    await delay(180);
    const now = new Date();
    const confirmTime = new Date(now.getTime() + 15000);
    const procTime = new Date(now.getTime() + 120000);

    const orderItems = req.items.map((item) => {
      const prod = DEMO_PRODUCTS.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        sku: prod?.sku || 'NX-SKU',
        title: prod?.title || 'NEXORA Product',
        image: prod?.images[0] || '',
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: Number((item.unitPrice * item.quantity).toFixed(2)),
      };
    });

    const initialStatus: OrderStatus =
      req.paymentMethod === 'CASH_ON_DELIVERY' ? 'PROCESSING' : 'PAYMENT_CONFIRMED';

    const timeline: OrderTimelineEvent[] = [
      {
        status: 'ORDER_PLACED',
        label: 'Order Placed',
        description: 'Order submitted via NEXORA Commerce checkout.',
        timestamp: now.toISOString(),
        location: 'Online Storefront',
      },
      {
        status: 'PAYMENT_CONFIRMED',
        label:
          req.paymentMethod === 'CASH_ON_DELIVERY'
            ? 'COD Verified'
            : 'Payment Confirmed',
        description: `Transaction ${req.paymentTransactionId} recorded.`,
        timestamp: confirmTime.toISOString(),
        location: 'Simulated Payment Service',
      },
      {
        status: 'PROCESSING',
        label: 'Processing',
        description: 'Order queued at nearest NEXORA Fulfillment Center.',
        timestamp: procTime.toISOString(),
        location: `${req.shippingAddress.city}, ${req.shippingAddress.state}`,
      },
    ];

    const newOrder: Order = {
      id: `ord-${Date.now().toString(36)}`,
      orderNumber: `NX-2026-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: 'demo-user-01',
      customerName: req.customerName,
      customerEmail: req.customerEmail,
      shippingAddress: {
        ...req.shippingAddress,
        id: `addr-${Date.now().toString(36)}`,
        isDefault: false,
      },
      items: orderItems,
      totals: req.totals,
      paymentMethod: req.paymentMethod,
      paymentTransactionId: req.paymentTransactionId,
      currentStatus: initialStatus,
      timeline,
      estimatedDeliveryDate: 'In 2–3 business days',
      trackingNumber: `NXTRK${Date.now().toString().slice(-9)}US`,
      carrier: 'NEXORA Express Logistics',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    const existing = readStoredOrders();
    saveStoredOrders([newOrder, ...existing]);
    return newOrder;
  },

  async listOrders(): Promise<Order[]> {
    await delay(100);
    return readStoredOrders();
  },

  async getOrderById(id: string): Promise<Order | null> {
    await delay(70);
    const orders = readStoredOrders();
    return orders.find((o) => o.id === id || o.orderNumber === id) ?? null;
  },

  async submitSupportTicket(req: SupportTicketRequest): Promise<SupportTicketResponse> {
    await delay(160);
    const ticket: SupportTicketResponse = {
      ticketId: `NX-SUP-${Date.now().toString(36).toUpperCase()}`,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      estimatedResponseHours: 4,
    };

    try {
      const raw = window.localStorage.getItem(DEMO_TICKETS_KEY);
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      list.unshift({ ...ticket, ...req });
      window.localStorage.setItem(DEMO_TICKETS_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage error
    }

    return ticket;
  },
};
