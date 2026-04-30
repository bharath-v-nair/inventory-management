import path from "path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";

const DB_PATH = path.join(process.cwd(), "prisma/dev.db");

const adapter = new PrismaBetterSqlite3({ url: DB_PATH });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.product.deleteMany();

  const products = [
    { name: "Wireless Mouse", sku: "WM-001", quantity: 42 },
    { name: "Mechanical Keyboard", sku: "MK-202", quantity: 15 },
    { name: "USB-C Hub", sku: "UCH-303", quantity: 8 },
    { name: "Monitor Stand", sku: "MS-404", quantity: 27 },
    { name: "Webcam HD 1080p", sku: "WC-505", quantity: 3 },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }

  console.log("✅ Seeded 5 sample products.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
