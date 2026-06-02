export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface GiftBox {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  price: number | string;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Candle {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface CandleScent {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  scentNotes: string;
  price: number | string;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CandleColor {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  hexCode: string;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GreetingCard {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  price: number | string;
  allowCustomMessage: boolean;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GiftComboCandle {
  id: string;
  giftComboId: string;
  candleId: string;
  candleColorId: string;
  candleScentId: string;
  quantity: number;
  candle: Candle;
  candleColor: CandleColor;
  candleScent: CandleScent;
}

export interface GiftCombo {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  includedGiftBoxId: string;
  includedGreetingCardId: string | null;
  comboPrice: number | string;
  occasion: string;
  isFeatured: boolean;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
  includedGiftBox: GiftBox;
  includedGreetingCard: GreetingCard | null;
  candles: GiftComboCandle[];
}

export interface CartItemCandle {
  id: string;
  cartItemId: string;
  candleId: string;
  candleColorId: string;
  candleScentId: string;
  quantity: number;
  candle: Candle;
  candleColor: CandleColor;
  candleScent: CandleScent;
}

export interface CartItem {
  id: string;
  cartId: string;
  itemType: 'COMBO' | 'CUSTOM_SET';
  giftComboId: string | null;
  giftBoxId: string | null;
  greetingCardId: string | null;
  customCardMessage: string | null;
  quantity: number;
  calculatedPrice: number | string;
  createdAt: string;
  updatedAt: string;
  
  // Populated relations
  giftCombo?: GiftCombo | null;
  giftBox?: GiftBox | null;
  greetingCard?: GreetingCard | null;
  customCandles?: CartItemCandle[];
}

export interface Cart {
  id: string;
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  items: CartItem[];
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'COD' | 'ONLINE_PLACEHOLDER';

export interface OrderItem {
  id: string;
  orderId: string;
  itemType: 'COMBO' | 'CUSTOM_SET';
  giftComboId: string | null;
  giftBoxSnapshot: {
    id: string;
    name: string;
    price: number;
  };
  candlesSnapshot: Array<{
    candleId: string;
    candleName: string;
    colorName: string;
    hexCode: string;
    scentName: string;
    scentNotes: string;
    quantity: number;
  }>;
  greetingCardSnapshot: {
    id: string;
    name: string;
    price: number;
  } | null;
  customCardMessage: string | null;
  quantity: number;
  unitPrice: number | string;
  totalPrice: number | string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  notes: string | null;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  totalAmount: number | string;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
}
