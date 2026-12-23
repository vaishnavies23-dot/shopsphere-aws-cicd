import type { Shop } from "../store/useShop";

function Navbar({ shop }: { shop: Shop }) {
  return (
    <nav style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      <button onClick={() => shop.openPage("products")}>Products</button>
      {shop.loggedIn ? (
        <>
          <button onClick={() => shop.openPage("cart")}>Cart ({shop.cartItems.length})</button>
          <button onClick={() => shop.openPage("orders")}>My Orders</button>
          {shop.isAdmin && <button onClick={() => shop.openPage("admin")}>Admin</button>}
          <button onClick={shop.logout}>Logout</button>
        </>
      ) : (
        <>
          <button onClick={() => shop.openPage("login")}>Login</button>
          <button onClick={() => shop.openPage("register")}>Register</button>
        </>
      )}
    </nav>
  );
}

export default Navbar;
