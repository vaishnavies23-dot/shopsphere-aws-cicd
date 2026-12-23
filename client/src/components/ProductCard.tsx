import type { Product } from "../types";
import { cardStyle, rupees } from "./styles";

interface Props {
  product: Product;
  loggedIn: boolean;
  onAdd: () => void;
}

function ProductCard({ product, loggedIn, onAdd }: Props) {
  return (
    <article style={cardStyle}>
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <h3>{rupees(Number(product.price))}</h3>
      <p>Stock: {product.stock}</p>
      <button disabled={!loggedIn || product.stock < 1} onClick={onAdd}>
        {loggedIn ? "Add to Cart" : "Login to buy"}
      </button>
    </article>
  );
}

export default ProductCard;
