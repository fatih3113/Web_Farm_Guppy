export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: 'ADMIN' | 'CUSTOMER';
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  isPrimary: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  strain: string;
  gender?: string;
  age?: string;
  condition: string;
  price: number;
  stock: number;
  description: string;
  careInfo?: string;
  shippingInfo?: string;
  isUniqueIndividual: boolean;
  images: ProductImage[];
  category?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  strain: string;
  gender?: string;
  price: number;
  stock: number;
  quantity: number;
  itemSubtotal: number;
  image: string | null;
  isUniqueIndividual: boolean;
}

export interface Cart {
  id: string;
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
}

export interface ShippingValidationResult {
  isAllowed: boolean;
  province: string;
  city: string;
  baseCost: number;
  packingFee?: number;
  estimatedDays: string | null;
  guaranteeNote?: string;
  reason?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  packingFee: number;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    strain: string;
    price: number;
    quantity: number;
    subtotal: number;
  }>;
  address?: {
    recipientName: string;
    phone: string;
    fullAddress: string;
    city: string;
    province: string;
  };
  payment?: {
    status: string;
    snapToken?: string;
    snapUrl?: string;
  };
}
