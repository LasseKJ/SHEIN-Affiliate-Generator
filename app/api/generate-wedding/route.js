import { NextResponse } from "next/server";
import { getDressProducts } from "../../../lib/googleSheetsClothing";
import { generateWeddingVideos, WEDDING_VIDEO_COUNTS } from "../../../lib/weddingPrompts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const videoCount = body?.videoCount;
  if (!WEDDING_VIDEO_COUNTS.includes(videoCount)) {
    return NextResponse.json({ error: "Vælg 1, 2, 4, 7 (Week) eller 8 videoer." }, { status: 400 });
  }

  try {
    const products = await getDressProducts("Wedding");
    return NextResponse.json({ videos: generateWeddingVideos(products, videoCount) });
  } catch (error) {
    console.error("Wedding prompt generation failed:", error);
    return NextResponse.json({ error: error.message || "Kunne ikke hente Wedding-kjoler fra Google Sheets." }, { status: 500 });
  }
}