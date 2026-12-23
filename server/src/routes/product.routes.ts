import { Router } from "express";
import { prisma } from "../config/database";
import { authenticate, requireAdmin } from "../middleware/auth";

const router = Router();

// Name is required, price must be above 0, stock must be a whole number (0 or more)
function isValidProduct(body: { name?: unknown; price?: unknown; stock?: unknown }) {
  const { name, price, stock } = body;
  return (
    Boolean(name) &&
    Number(price) > 0 &&
    Number.isFinite(Number(price)) &&
    stock !== null &&
    stock !== "" &&
    Number.isInteger(Number(stock)) &&
    Number(stock) >= 0
  );
}

// LIST PRODUCTS (optional ?search=name)
router.get("/", async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : undefined;
    const products = await prisma.product.findMany({
      where: search ? { name: { contains: search } } : undefined,
      orderBy: { createdAt: "desc" }
    });
    res.json(products);
  } catch {
    res.status(500).json({ message: "Unable to fetch products" });
  }
});

// VIEW ONE PRODUCT
router.get("/:id", async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: Number(req.params.id) } });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch {
    res.status(500).json({ message: "Unable to fetch product" });
  }
});

// CREATE PRODUCT - ADMIN ONLY
router.post("/", authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, description, price, stock, imageUrl } = req.body;

    if (!isValidProduct(req.body)) {
      return res.status(400).json({ message: "Invalid product data" });
    }

    const product = await prisma.product.create({
      data: { name, description, price: Number(price), stock: Number(stock), imageUrl }
    });

    res.status(201).json(product);
  } catch {
    res.status(500).json({ message: "Product creation failed" });
  }
});

// UPDATE PRODUCT - ADMIN ONLY (also used to change the stock)
router.put("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, price, stock, imageUrl } = req.body;

    if (!Number.isInteger(id) || !isValidProduct(req.body)) {
      return res.status(400).json({ message: "Invalid product data" });
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = await prisma.product.update({
      where: { id },
      data: { name, description, price: Number(price), stock: Number(stock), imageUrl }
    });

    res.json(product);
  } catch {
    res.status(500).json({ message: "Product update failed" });
  }
});

// DELETE PRODUCT - ADMIN ONLY
router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Old orders must keep their product details, so an ordered product is not deleted
    const timesOrdered = await prisma.orderItem.count({ where: { productId: id } });
    if (timesOrdered > 0) {
      return res.status(409).json({
        message: "This product is in past orders. Set its stock to 0 instead of deleting it."
      });
    }

    // Take it out of all carts first, then delete it. Both happen together or not at all.
    await prisma.$transaction([
      prisma.cartItem.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } })
    ]);

    res.json({ message: "Product deleted" });
  } catch {
    res.status(500).json({ message: "Product deletion failed" });
  }
});

export default router;
