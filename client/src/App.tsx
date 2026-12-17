import { useEffect, useState } from "react";
import api from "./services/api";

interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string | number;
  stock: number;
}

interface CartItem {
  id: number;
  quantity: number;
  product: Product;
}

interface Order {
  id: number;
  total: string | number;
  status: string;
  items: unknown[];
}

type Page = "products" | "login" | "register" | "cart" | "orders";

const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem("token")));
  const [page, setPage] = useState<Page>("products");

  async function loadProducts(term = "") {
    const response = await api.get<Product[]>("/products", {
      params: term ? { search: term } : undefined
    });
    setProducts(response.data);
  }

  async function loadCart() {
    const response = await api.get<{ items: CartItem[] }>("/cart");
    setCartItems(response.data.items ?? []);
  }

  async function loadOrders() {
    const response = await api.get<Order[]>("/orders");
    setOrders(response.data);
  }

  useEffect(() => {
    loadProducts().catch(() => setMessage("Unable to load products"));
    if (loggedIn) {
      loadCart().catch(() => setMessage("Unable to load cart"));
    }
  }, [loggedIn]);

  async function register() {
    try {
      await api.post("/auth/register", { name, email, password });
      setMessage("Registration successful. Please login.");
      setPage("login");
    } catch {
      setMessage("Registration failed (password needs 8+ characters, email must be new)");
    }
  }

  async function login() {
    try {
      const response = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", response.data.token);
      setLoggedIn(true);
      setPage("products");
      setMessage(`Welcome, ${response.data.user.name}`);
    } catch {
      setMessage("Invalid login details");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setLoggedIn(false);
    setCartItems([]);
    setOrders([]);
    setPage("products");
    setMessage("Logged out");
  }

  async function addToCart(productId: number) {
    try {
      await api.post("/cart", { productId, quantity: 1 });
      await loadCart();
      setMessage("Product added to cart");
    } catch {
      setMessage("Please login or check stock availability");
    }
  }

  async function removeItem(id: number) {
    await api.delete(`/cart/${id}`);
    await loadCart();
  }

  async function checkout() {
    try {
      const response = await api.post("/orders");
      setMessage(`Order ${response.data.order.id} placed successfully`);
      await Promise.all([loadCart(), loadOrders(), loadProducts(search)]);
      setPage("orders");
    } catch {
      setMessage("Checkout failed");
    }
  }

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );

  const card = { border: "1px solid #ddd", borderRadius: 10, padding: 16 };

  return (
    <main style={{ maxWidth: 1100, margin: "auto", padding: 24, fontFamily: "Arial" }}>
      <h1>ShopSphere</h1>
      <p>Online Shopping Application</p>

      <nav style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button onClick={() => setPage("products")}>Products</button>
        {loggedIn ? (
          <>
            <button onClick={() => { loadCart(); setPage("cart"); }}>
              Cart ({cartItems.length})
            </button>
            <button onClick={() => { loadOrders(); setPage("orders"); }}>My Orders</button>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <button onClick={() => setPage("login")}>Login</button>
            <button onClick={() => setPage("register")}>Register</button>
          </>
        )}
      </nav>

      <p>{message}</p>

      {page === "register" && (
        <section style={{ display: "grid", gap: 8, maxWidth: 320 }}>
          <h2>Register</h2>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password (8+ characters)" value={password}
            onChange={(e) => setPassword(e.target.value)} />
          <button onClick={register}>Create Account</button>
        </section>
      )}

      {page === "login" && (
        <section style={{ display: "grid", gap: 8, maxWidth: 320 }}>
          <h2>Customer Login</h2>
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)} />
          <button onClick={login}>Login</button>
        </section>
      )}

      {page === "products" && (
        <section>
          <h2>Available Products</h2>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <input placeholder="Search products" value={search}
              onChange={(e) => setSearch(e.target.value)} />
            <button onClick={() => loadProducts(search)}>Search</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 }}>
            {products.map((product) => (
              <article key={product.id} style={card}>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <h3>{rupees(Number(product.price))}</h3>
                <p>Stock: {product.stock}</p>
                <button disabled={!loggedIn || product.stock < 1} onClick={() => addToCart(product.id)}>
                  {loggedIn ? "Add to Cart" : "Login to buy"}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {page === "cart" && (
        <section>
          <h2>Shopping Cart</h2>
          {cartItems.length === 0 && <p>Your cart is empty.</p>}
          {cartItems.map((item) => (
            <article key={item.id} style={{ ...card, marginBottom: 12 }}>
              <h3>{item.product.name}</h3>
              <p>Quantity: {item.quantity}</p>
              <p>Price: {rupees(Number(item.product.price) * item.quantity)}</p>
              <button onClick={() => removeItem(item.id)}>Remove</button>
            </article>
          ))}
          <h2>Total: {rupees(total)}</h2>
          <button disabled={cartItems.length === 0} onClick={checkout}>Place Order</button>
        </section>
      )}

      {page === "orders" && (
        <section>
          <h2>My Orders</h2>
          {orders.length === 0 && <p>No orders yet.</p>}
          {orders.map((order) => (
            <article key={order.id} style={{ borderBottom: "1px solid #ddd" }}>
              <h3>Order #{order.id}</h3>
              <p>Total: {rupees(Number(order.total))}</p>
              <p>Status: {order.status}</p>
              <p>Items: {order.items.length}</p>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default App;
