export type CategorySlug =
  | 'electronics'
  | 'smartphones'
  | 'laptops'
  | 'fashion'
  | 'home-kitchen'
  | 'furniture'
  | 'books'
  | 'sports'
  | 'beauty'
  | 'grocery';

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  description: string;
  image: string;
  itemCount: number;
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
}

export interface SellerInfo {
  id: string;
  name: string;
  rating: number;
  fulfillmentType: 'NEXORA_FULFILLED' | 'MERCHANT_DIRECT';
  shipsFrom: string;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  brand: string;
  category: CategorySlug;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  stockQuantity: number;
  stockStatus: StockStatus;
  images: string[];
  shortDescription: string;
  description: string;
  specifications: ProductSpecification[];
  highlights: string[];
  seller: SellerInfo;
  deliveryEstimateDays: number;
  returnPolicyDays: number;
  tags: Array<
    | 'todays_deal'
    | 'best_seller'
    | 'recommended'
    | 'trending'
    | 'new_arrival'
    | 'limited_offer'
  >;
  createdAt: string;
}

export type SortOption =
  | 'relevance'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'newest';

export interface ProductQueryParams {
  query?: string;
  category?: CategorySlug | 'all';
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  tag?: Product['tags'][number];
  sort?: SortOption;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableBrands: string[];
}

export interface InventoryCheckResponse {
  productId: string;
  available: boolean;
  stockQuantity: number;
  stockStatus: StockStatus;
  reservedUntil?: string;
}

export interface CartItem {
  productId: string;
  sku: string;
  title: string;
  brand: string;
  image: string;
  unitPrice: number;
  originalPrice?: number;
  quantity: number;
  maxQuantity: number;
  stockStatus: StockStatus;
  sellerName: string;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  taxAmount: number;
  grandTotal: number;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  createdAt: string;
  membershipTier: 'Standard' | 'NEXORA Prime';
}

export interface AuthSession {
  user: UserProfile;
  accessToken: string;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export type PaymentMethod = 'SIMULATED_CARD' | 'SIMULATED_UPI' | 'CASH_ON_DELIVERY';

export interface SimulatedPaymentRequest {
  orderDraftId: string;
  amount: number;
  currency: 'USD';
  method: PaymentMethod;
  testCardLast4?: string;
  testCardExpiry?: string;
  testUpiId?: string;
}

export interface SimulatedPaymentResponse {
  transactionId: string;
  status: 'SUCCEEDED' | 'FAILED' | 'PENDING_COD';
  method: PaymentMethod;
  amount: number;
  processedAt: string;
  failureReason?: string;
  simulationNotice: string;
}

export type OrderStatus =
  | 'ORDER_PLACED'
  | 'PAYMENT_CONFIRMED'
  | 'PROCESSING'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderTimelineEvent {
  status: OrderStatus;
  label: string;
  description: string;
  timestamp: string;
  location?: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  title: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: Address;
  items: OrderItem[];
  totals: CartTotals;
  paymentMethod: PaymentMethod;
  paymentTransactionId: string;
  currentStatus: OrderStatus;
  timeline: OrderTimelineEvent[];
  estimatedDeliveryDate: string;
  trackingNumber?: string;
  carrier?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>;
  paymentMethod: PaymentMethod;
  paymentTransactionId: string;
  totals: CartTotals;
}

export type SupportTicketCategory =
  | 'ORDER_ISSUE'
  | 'PAYMENT_BILLING'
  | 'SHIPPING_DELIVERY'
  | 'RETURNS_REFUNDS'
  | 'ACCOUNT_ACCESS'
  | 'PRODUCT_INQUIRY';

export interface SupportTicketRequest {
  name: string;
  email: string;
  category: SupportTicketCategory;
  orderNumber?: string;
  subject: string;
  message: string;
}

export interface SupportTicketResponse {
  ticketId: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
  estimatedResponseHours: number;
}

export interface DeliveryLocation {
  city: string;
  postalCode: string;
  country: string;
}

/* Telemetry Types (OpenTelemetry-compatible) */
export type TelemetryEventType =
  | 'page_navigation'
  | 'api_request'
  | 'api_error'
  | 'checkout_failure'
  | 'cart_operation'
  | 'customer_interaction';

export interface TelemetrySpan {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  correlationId: string;
  name: string;
  kind: 'CLIENT' | 'INTERNAL';
  startTimeUnixNano: string;
  endTimeUnixNano: string;
  durationMs: number;
  status: {
    code: 'OK' | 'ERROR';
    message?: string;
  };
  attributes: Record<string, string | number | boolean>;
}

export interface TelemetryLogRecord {
  timestamp: string;
  severity: 'INFO' | 'WARN' | 'ERROR';
  eventType: TelemetryEventType;
  traceId: string;
  spanId: string;
  correlationId: string;
  message: string;
  attributes: Record<string, string | number | boolean>;
}

export interface TelemetryMetricPoint {
  name: string;
  unit: string;
  value: number;
  timestamp: string;
  attributes: Record<string, string | number | boolean>;
}
