import { NextResponse } from "next/server";
import { getCategoryCatalog } from "@/lib/db/products";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  const { slug } = await params;

  try {
    const catalog = await getCategoryCatalog(slug);
    if (!catalog) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json(catalog);
  } catch {
    return NextResponse.json({ error: "Failed to fetch category" }, { status: 500 });
  }
}
