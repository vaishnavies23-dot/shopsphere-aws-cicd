import CartItemCard from "../components/CartItemCard";
import { rupees } from "../components/styles";
import type { Shop } from "../store/useShop";

function CartPage({ shop }: { shop: Shop }) {
  const total = shop.cartItems.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );

  return (
    <section>
      <h2>Shopping Cart</h2>
      {shop.cartItems.length === 0 && <p>Your cart is empty.</p>}
      {shop.cartItems.map((item) => (
        <CartItemCard key={item.id} item={item}
          onChangeQuantity={(quantity) => shop.changeQuantity(item.id, quantity)}
          onRemove={() => shop.removeItem(item.id)} />
      ))}
      <h2>Total: {rupees(total)}</h2>
      <button disabled={shop.cartItems.length === 0} onClick={shop.checkout}>Place Order</button>
    </section>
  );
}

export default CartPage;
