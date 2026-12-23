import { useState } from "react";
import ProductForm from "../components/ProductForm";
import { rupees } from "../components/styles";
import type { Shop } from "../store/useShop";
import type { Product, ProductInput } from "../types";

const cell = { borderBottom: "1px solid #ddd", padding: 8 };

function AdminPage({ shop }: { shop: Shop }) {
  const [editing, setEditing] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formNumber, setFormNumber] = useState(0); // a new number gives a fresh, empty form

  function resetForm() {
    setEditing(null);
    setFormNumber(formNumber + 1);
  }

  async function save(input: ProductInput) {
    const saved = editing
      ? await shop.updateProduct(editing.id, input)
      : await shop.createProduct(input);
    if (saved) resetForm();
  }

  async function confirmDelete(product: Product) {
    const deleted = await shop.deleteProduct(product.id);
    setDeletingId(null);
    if (deleted && editing?.id === product.id) resetForm();
  }

  return (
    <section>
      <h2>Admin: Manage Products</h2>

      <ProductForm key={`${editing?.id ?? "new"}-${formNumber}`} product={editing}
        onSave={save} onCancel={resetForm} />

      <table style={{ width: "100%", marginTop: 24, borderCollapse: "collapse", textAlign: "left" }}>
        <thead>
          <tr>
            <th style={cell}>Name</th>
            <th style={cell}>Price</th>
            <th style={cell}>Stock</th>
            <th style={cell}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {shop.products.map((product) => (
            <tr key={product.id}>
              <td style={cell}>{product.name}</td>
              <td style={cell}>{rupees(Number(product.price))}</td>
              <td style={cell}>{product.stock}</td>
              <td style={cell}>
                {deletingId === product.id ? (
                  <>
                    Delete this product?{" "}
                    <button onClick={() => confirmDelete(product)}>Yes, delete</button>{" "}
                    <button onClick={() => setDeletingId(null)}>No</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setEditing(product)}>Edit</button>{" "}
                    <button onClick={() => setDeletingId(product.id)}>Delete</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default AdminPage;
