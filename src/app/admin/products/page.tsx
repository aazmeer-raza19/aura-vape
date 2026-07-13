import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminShell from "@/components/admin/AdminShell";
import AdminProductsPanel from "@/components/admin/AdminProductsPanel";
import { formatPrice } from "@/lib/format";

export default async function AdminProductsPage() {
  const user = await requireAdminSession();
  if (!user) redirect("/admin/login");

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: true, brand: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: true } },
      },
    }),
  ]);

  const serialized = products.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    priceLabel: formatPrice(product.price),
    image: product.image,
    category: product.category.name,
    categorySlug: product.category.slug,
    brand: product.brand?.name ?? "—",
    stock: product.stock,
    isActive: product.isActive,
    isNewArrival: product.isNewArrival,
    isTrending: product.isTrending,
  }));

  const categoryTabs = categories
    .filter((category) => category._count.products > 0)
    .map((category) => ({
      slug: category.slug,
      name: category.name,
      count: category._count.products,
    }));

  return (
    <AdminShell userName={user.name}>
      <div className="admin-card">
        <AdminProductsPanel products={serialized} categories={categoryTabs} />
      </div>
    </AdminShell>
  );
}
