import { rupees } from "../components/styles";
import type { Shop } from "../store/useShop";

function OrdersPage({ shop }: { shop: Shop }) {
  return (
    <section>
      <h2>My Orders</h2>
      {shop.orders.length === 0 && <p>No orders yet.</p>}
      {shop.orders.map((order) => (
        <article key={order.id} style={{ borderBottom: "1px solid #ddd" }}>
          <h3>Order #{order.id}</h3>
          <p>Total: {rupees(Number(order.total))}</p>
          <p>Status: {order.status}</p>
          <p>Items: {order.items.length}</p>
        </article>
      ))}
    </section>
  );
}

export default OrdersPage;
