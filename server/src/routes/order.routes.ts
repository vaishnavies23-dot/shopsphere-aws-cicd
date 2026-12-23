import { Router } from "express";
import { prisma } from "../config/database";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// CHECKOUT
router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const order = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId: req.user!.id },
        include: { items: { include: { product: true } } }
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("Cart is empty");
      }

      let total = 0;
      for (const item of cart.items) {
        if (item.product.stock < item.quantity) {
          throw new Error(`Insufficient stock: ${item.product.name}`);
        }
        total += Number(item.product.price) * item.quantity;
      }

      const createdOrder = await tx.order.create({
        data: {
          userId: req.user!.id,
          total,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price
            }))
          }
        },
        include: { items: true }
      });

      for (const item of cart.items) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } }
        });
        if (updated.count !== 1) {
          throw new Error("Stock changed during checkout");
        }
      }

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return createdOrder;
    });

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    res.status(400).json({ message: error instanceof Error ? error.message : "Checkout failed" });
  }
});

// ORDER HISTORY
router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user!.id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" }
    });
    res.json(orders);
  } catch {
    res.status(500).json({ message: "Unable to fetch orders" });
  }
});

export default router;
