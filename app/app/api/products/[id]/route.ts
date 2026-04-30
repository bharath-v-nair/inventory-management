import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// PATCH /api/products/[id]  { quantity }
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const qty = Number(body.quantity);

  if (!Number.isInteger(qty) || qty < 0) {
    return NextResponse.json(
      { error: "Quantity must be a non-negative integer." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.product.update({
      where: { id },
      data: { quantity: qty },
    });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
}

// DELETE /api/products/[id]
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
}
