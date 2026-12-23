import type { CartItem } from "../types";
import { cardStyle, rupees } from "./styles";

interface Props {
  item: CartItem;
  onChangeQuantity: (quantity: number) => void;
  onRemove: () => void;
}

function CartItemCard({ item, onChangeQuantity, onRemove }: Props) {
  const { product, quantity } = item;

  return (
    <article style={{ ...cardStyle, marginBottom: 12 }}>
      <h3>{product.name}</h3>
      <p>
        Quantity:{" "}
        <button aria-label="Decrease quantity" disabled={quantity <= 1}
          onClick={() => onChangeQuantity(quantity - 1)}>−</button>
        <strong style={{ margin: "0 10px" }}>{quantity}</strong>
        <button aria-label="Increase quantity" disabled={quantity >= product.stock}
          onClick={() => onChangeQuantity(quantity + 1)}>+</button>
      </p>
      <p>Price: {rupees(Number(product.price) * quantity)}</p>
      <button onClick={onRemove}>Remove</button>
    </article>
  );
}

export default CartItemCard;
