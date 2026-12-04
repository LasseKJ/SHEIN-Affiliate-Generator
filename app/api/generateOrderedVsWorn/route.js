import { NextResponse } from "next/server";
import { getOrderedVsWornProducts, getOrderedVsWornTemplate } from "../../../lib/googleSheetsClothing";
import { ORDERED_VS_WORN_POST_COUNTS, generateOrderedVsWornPosts } from "../../../lib/orderedVsWornPrompts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const postCount = Number(body?.postCount || 1);
  const presentation = body?.presentation || "model";
  if (!ORDERED_VS_WORN_POST_COUNTS.includes(postCount)) {
    return NextResponse.json({ success: false, error: "Choose 1, 2, 4, 7 (Week), or 8 posts." }, { status: 400 });
  }
  if (!["model", "bed"].includes(presentation)) {
    return NextResponse.json({ success: false, error: "Choose AI model or bed flatlay." }, { status: 400 });
  }

  try {
    const [products, template] = await Promise.all([
      getOrderedVsWornProducts(postCount),
      getOrderedVsWornTemplate()
    ]);
    const posts = generateOrderedVsWornPosts(products, presentation, template.imageUrl);
    return NextResponse.json({ success: true, posts });
  } catch (error) {
    console.error("Ordered versus worn generation failed:", error);
    return NextResponse.json({
      success: false,
      error: error?.message || "Could not select products from Google Sheets."
    }, { status: 500 });
  }
}
