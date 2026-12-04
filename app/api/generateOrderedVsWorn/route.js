import { NextResponse } from "next/server";
import { getOrderedVsWornProducts, getOrderedVsWornTemplate } from "../../../lib/googleSheetsClothing";
import { ORDERED_VS_WORN_VIDEO_COUNTS, generateOrderedVsWornVideos } from "../../../lib/orderedVsWornPrompts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const videoCount = Number(body?.videoCount || 1);
  const presentation = body?.presentation || "model";
  if (!ORDERED_VS_WORN_VIDEO_COUNTS.includes(videoCount)) {
    return NextResponse.json({ success: false, error: "Choose 1, 2, 4, 7 (Week), or 8 videos." }, { status: 400 });
  }
  if (!["model", "bed"].includes(presentation)) {
    return NextResponse.json({ success: false, error: "Choose AI model or bed flatlay." }, { status: 400 });
  }

  try {
    const [products, template] = await Promise.all([
      getOrderedVsWornProducts(videoCount),
      getOrderedVsWornTemplate()
    ]);
    const videos = generateOrderedVsWornVideos(products, presentation, template.imageUrl);
    return NextResponse.json({ success: true, videos });
  } catch (error) {
    console.error("Ordered versus worn generation failed:", error);
    return NextResponse.json({
      success: false,
      error: error?.message || "Could not select products from Google Sheets."
    }, { status: 500 });
  }
}
