import { Router } from "express";
import { prisma } from "../config/database";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// ADD TO CART
router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const productId = Number(req.body.productId);
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Invalid product or quantity" });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || product.stock < quantity) {
      return res.status(400).json({ message: "Product unavailable or insufficient stock" });
    }

    const cart = await prisma.cart.upsert({
      where: { userId },
      create: { userId },
      update: {}
    });

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } }
    });

    const newQuantity = (existing?.quantity ?? 0) + quantity;
    if (newQuantity > product.stock) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    await prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId } },
      create: { cartId: cart.id, productId, quantity },
      update: { quantity: newQuantity }
    });

    res.status(201).json({ message: "Added to cart" });
  } catch {
    res.status(500).json({ message: "Cart operation failed" });
  }
});

// VIEW CART
router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user!.id },
      include: { items: { include: { product: true } } }
    });
    res.json(cart ?? { items: [] });
  } catch {
    res.status(500).json({ message: "Unable to retrieve cart" });
  }
});

// CHANGE QUANTITY OF A CART ITEM
router.put("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const itemId = Number(req.params.id);
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(itemId) || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be 1 or more" });
    }

    // Find the item only inside this user's own cart
    const item = await prisma.cartItem.findFirst({
      where: { id: itemId, cart: { userId: req.user!.id } },
      include: { product: true }
    });

    if (!item) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    if (quantity > item.product.stock) {
      return res.status(400).json({ message: `Only ${item.product.stock} in stock` });
    }

    await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
    res.json({ message: "Quantity updated" });
  } catch {
    res.status(500).json({ message: "Unable to update quantity" });
  }
});

// REMOVE CART ITEM
router.delete("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const itemId = Number(req.params.id);
    const item = await prisma.cartItem.findFirst({
      where: { id: itemId, cart: { userId: req.user!.id } }
    });

    if (!item) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    await prisma.cartItem.delete({ where: { id: itemId } });
    res.json({ message: "Item removed" });
  } catch {
    res.status(500).json({ message: "Unable to remove item" });
  }
});

export default router;
