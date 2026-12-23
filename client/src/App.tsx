import Navbar from "./components/Navbar";
import AdminPage from "./pages/AdminPage";
import CartPage from "./pages/CartPage";
import LoginPage from "./pages/LoginPage";
import OrdersPage from "./pages/OrdersPage";
import ProductsPage from "./pages/ProductsPage";
import RegisterPage from "./pages/RegisterPage";
import { useShop } from "./store/useShop";

function App() {
  const shop = useShop();

  return (
    <main style={{ maxWidth: 1100, margin: "auto", padding: 24, fontFamily: "Arial" }}>
      <h1>ShopSphere</h1>
      <p>Online Shopping Application</p>

      <Navbar shop={shop} />
      <p>{shop.message}</p>

      {shop.page === "products" && <ProductsPage shop={shop} />}
      {shop.page === "register" && <RegisterPage shop={shop} />}
      {shop.page === "login" && <LoginPage shop={shop} />}
      {shop.page === "cart" && <CartPage shop={shop} />}
      {shop.page === "orders" && <OrdersPage shop={shop} />}
      {shop.page === "admin" && shop.isAdmin && <AdminPage shop={shop} />}
    </main>
  );
}

export default App;
