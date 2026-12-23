import ProductCard from "../components/ProductCard";
import type { Shop } from "../store/useShop";

function ProductsPage({ shop }: { shop: Shop }) {
  return (
    <section>
      <h2>Available Products</h2>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input placeholder="Search products" value={shop.search}
          onChange={(e) => shop.setSearch(e.target.value)} />
        <button onClick={() => shop.loadProducts(shop.search)}>Search</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 }}>
        {shop.products.map((product) => (
          <ProductCard key={product.id} product={product} loggedIn={shop.loggedIn}
            onAdd={() => shop.addToCart(product.id)} />
        ))}
      </div>
    </section>
  );
}

export default ProductsPage;
