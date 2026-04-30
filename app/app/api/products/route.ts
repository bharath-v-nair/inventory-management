import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/products?q=search
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";

  const products = await prisma.product.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { sku: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products);
}

// POST /api/products  { name, sku, quantity }
export async function POST(request: Request) {
  const body = await request.json();
  const { name, sku, quantity } = body;

  if (!name || typeof name !== "string" || name.trim() === "") {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 0) {
    return NextResponse.json(
      { error: "Quantity must be a non-negative integer." },
      { status: 400 }
    );
  }

  const product = await prisma.product.create({
    data: {
      name: name.trim(),
      sku: sku?.trim() || null,
      quantity: qty,
    },
  });

  return NextResponse.json(product, { status: 201 });
}
