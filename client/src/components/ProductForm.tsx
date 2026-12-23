import { useState } from "react";
import type { FormEvent } from "react";
import type { Product, ProductInput } from "../types";
import { formStyle } from "./styles";

interface Props {
  product: Product | null; // null means "add a new product"
  onSave: (input: ProductInput) => void;
  onCancel: () => void;
}

// One form for both adding and editing a product
function ProductForm({ product, onSave, onCancel }: Props) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");

  function submit(event: FormEvent) {
    event.preventDefault(); // stop the browser from reloading the page
    onSave({ name, description, price: Number(price), stock: Number(stock) });
  }

  return (
    <form onSubmit={submit} style={formStyle}>
      <h3>{product ? `Edit: ${product.name}` : "Add a product"}</h3>
      <input required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input placeholder="Description" value={description}
        onChange={(e) => setDescription(e.target.value)} />
      <input required type="number" min="0.01" step="0.01" placeholder="Price" value={price}
        onChange={(e) => setPrice(e.target.value)} />
      <input required type="number" min="0" step="1" placeholder="Stock" value={stock}
        onChange={(e) => setStock(e.target.value)} />
      <button type="submit">{product ? "Save Changes" : "Add Product"}</button>
      {product && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}

export default ProductForm;
