// Shapes of the data that the API sends back

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string | number;
  stock: number;
}

// What the admin types into the product form
export interface ProductInput {
  name: string;
  description: string;
  price: number;
  stock: number;
}

export interface CartItem {
  id: number;
  quantity: number;
  product: Product;
}

export interface Order {
  id: number;
  total: string | number;
  status: string;
  items: unknown[];
}

export type Page = "products" | "login" | "register" | "cart" | "orders" | "admin";
