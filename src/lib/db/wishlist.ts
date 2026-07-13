import { prisma } from "@/lib/prisma";

export interface WishlistProduct {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
  price: number;
  image: string;
  brand?: string;
  stock: number;
  inWishlistAt: string;
}

function mapWishlistItem(item: {
  createdAt: Date;
  product: {
    id: string;
    legacyId: string | null;
    name: string;
    slug: string;
    price: number;
    image: string;
    stock: number;
    brand: { name: string } | null;
    category: { slug: string };
  };
}): WishlistProduct {
  return {
    id: item.product.legacyId ?? item.product.id,
    slug: item.product.slug,
    categorySlug: item.product.category.slug,
    name: item.product.name,
    price: item.product.price,
    image: item.product.image,
    brand: item.product.brand?.name,
    stock: item.product.stock,
    inWishlistAt: item.createdAt.toISOString(),
  };
}

export async function getUserWishlist(userId: string) {
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    include: {
      product: {
        include: { brand: true, category: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return items
    .filter((item) => item.product.isActive)
    .map(mapWishlistItem);
}

export async function addToWishlist(userId: string, productId: string) {
  const product = await prisma.product.findFirst({
    where: {
      OR: [{ id: productId }, { legacyId: productId }, { slug: productId }],
      isActive: true,
    },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  await prisma.wishlistItem.upsert({
    where: {
      userId_productId: { userId, productId: product.id },
    },
    update: {},
    create: { userId, productId: product.id },
  });

  return product.id;
}

export async function addToWishlistBySlug(
  userId: string,
  slug: string,
  categorySlug: string,
) {
  const product = await prisma.product.findFirst({
    where: {
      slug,
      isActive: true,
      category: { slug: categorySlug },
    },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  await prisma.wishlistItem.upsert({
    where: {
      userId_productId: { userId, productId: product.id },
    },
    update: {},
    create: { userId, productId: product.id },
  });

  return product.id;
}

export async function removeFromWishlist(userId: string, productId: string) {
  const product = await prisma.product.findFirst({
    where: {
      OR: [{ id: productId }, { legacyId: productId }, { slug: productId }],
    },
    select: { id: true },
  });

  if (!product) return;

  await prisma.wishlistItem.deleteMany({
    where: { userId, productId: product.id },
  });
}

export async function removeFromWishlistBySlug(
  userId: string,
  slug: string,
  categorySlug: string,
) {
  const product = await prisma.product.findFirst({
    where: { slug, category: { slug: categorySlug } },
    select: { id: true },
  });

  if (!product) return;

  await prisma.wishlistItem.deleteMany({
    where: { userId, productId: product.id },
  });
}

export async function mergeGuestWishlist(
  userId: string,
  items: Array<{ slug: string; categorySlug: string }>,
) {
  for (const item of items) {
    try {
      await addToWishlistBySlug(userId, item.slug, item.categorySlug);
    } catch {
      // skip invalid products
    }
  }
}
