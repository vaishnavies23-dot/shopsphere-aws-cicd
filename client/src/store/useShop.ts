import { useEffect, useState } from "react";
import axios from "axios";
import api from "../services/api";
import type { CartItem, Order, Page, Product, ProductInput } from "../types";

// Shows the API's own message when there is one, for example "Only 3 in stock"
function errorText(error: unknown, fallback: string) {
  return (axios.isAxiosError(error) && error.response?.data?.message) || fallback;
}

// All the shared data of the shop, and the functions that change it.
// App.tsx calls this once and passes the result to every page.
export function useShop() {
  const [page, setPage] = useState<Page>("products");
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const [role, setRole] = useState(localStorage.getItem("role") ?? "");

  // The admin page is only hidden here. The API does the real check.
  const isAdmin = loggedIn && role === "ADMIN";

  // ----- Load data -----

  async function loadProducts(term = "") {
    try {
      const response = await api.get<Product[]>("/products", {
        params: term ? { search: term } : undefined
      });
      setProducts(response.data);
    } catch {
      setMessage("Unable to load products");
    }
  }

  async function loadCart() {
    try {
      const response = await api.get<{ items: CartItem[] }>("/cart");
      setCartItems(response.data.items ?? []);
    } catch (error) {
      setMessage(errorText(error, "Unable to load cart"));
    }
  }

  async function loadOrders() {
    try {
      const response = await api.get<Order[]>("/orders");
      setOrders(response.data);
    } catch (error) {
      setMessage(errorText(error, "Unable to load orders"));
    }
  }

  useEffect(() => {
    loadProducts();
    if (loggedIn) {
      loadCart();
    }
  }, [loggedIn]);

  // Opens a page and refreshes the data it shows
  function openPage(next: Page) {
    setMessage("");
    setPage(next);
    if (next === "cart") loadCart();
    if (next === "orders") loadOrders();
    if (next === "products") loadProducts(search);
    if (next === "admin") loadProducts();
  }

  // ----- Account -----

  async function register(name: string, email: string, password: string) {
    try {
      await api.post("/auth/register", { name, email, password });
      setMessage("Registration successful. Please login.");
      setPage("login");
    } catch (error) {
      setMessage(errorText(error, "Registration failed"));
    }
  }

  async function login(email: string, password: string) {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { token, user } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", user.role);
      setRole(user.role);
      setLoggedIn(true);
      setPage("products");
      setMessage(`Welcome, ${user.name}`);
    } catch {
      setMessage("Invalid login details");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setRole("");
    setLoggedIn(false);
    setCartItems([]);
    setOrders([]);
    setPage("products");
    setMessage("Logged out");
  }

  // ----- Cart and checkout -----

  async function addToCart(productId: number) {
    try {
      await api.post("/cart", { productId, quantity: 1 });
      await loadCart();
      setMessage("Product added to cart");
    } catch (error) {
      setMessage(errorText(error, "Unable to add to cart"));
    }
  }

  async function changeQuantity(itemId: number, quantity: number) {
    try {
      await api.put(`/cart/${itemId}`, { quantity });
      await loadCart();
      setMessage("Quantity updated");
    } catch (error) {
      setMessage(errorText(error, "Unable to update quantity"));
    }
  }

  async function removeItem(itemId: number) {
    try {
      await api.delete(`/cart/${itemId}`);
      await loadCart();
      setMessage("Item removed");
    } catch (error) {
      setMessage(errorText(error, "Unable to remove item"));
    }
  }

  async function checkout() {
    try {
      const response = await api.post("/orders");
      await Promise.all([loadCart(), loadOrders(), loadProducts(search)]);
      setPage("orders");
      setMessage(`Order ${response.data.order.id} placed successfully`);
    } catch (error) {
      setMessage(errorText(error, "Checkout failed"));
    }
  }

  // ----- Admin: products -----
  // Each one returns true when it worked, so the page knows it can clear the form

  async function createProduct(input: ProductInput) {
    try {
      await api.post("/products", input);
      await loadProducts();
      setMessage("Product added");
      return true;
    } catch (error) {
      setMessage(errorText(error, "Unable to add product"));
      return false;
    }
  }

  async function updateProduct(id: number, input: ProductInput) {
    try {
      await api.put(`/products/${id}`, input);
      await loadProducts();
      setMessage("Product updated");
      return true;
    } catch (error) {
      setMessage(errorText(error, "Unable to update product"));
      return false;
    }
  }

  async function deleteProduct(id: number) {
    try {
      await api.delete(`/products/${id}`);
      await Promise.all([loadProducts(), loadCart()]);
      setMessage("Product deleted");
      return true;
    } catch (error) {
      setMessage(errorText(error, "Unable to delete product"));
      return false;
    }
  }

  return {
    page, message, products, cartItems, orders, search, loggedIn, isAdmin,
    openPage, setSearch, loadProducts,
    register, login, logout,
    addToCart, changeQuantity, removeItem, checkout,
    createProduct, updateProduct, deleteProduct
  };
}

export type Shop = ReturnType<typeof useShop>;
