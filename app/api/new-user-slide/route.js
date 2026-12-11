import { NextResponse } from "next/server";
import { getNewUserSlideTemplate } from "../../../lib/googleSheetsClothing";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const newUserSlideTemplate = await getNewUserSlideTemplate();
    return NextResponse.json({
      success: true,
      newUserSlideTemplate: {
        id: newUserSlideTemplate.id,
        imageUrl: newUserSlideTemplate.imageUrl
      }
    });
  } catch (error) {
    console.error("T002 NewUserSlide lookup failed:", error);
    return NextResponse.json({
      success: false,
      error: error?.message || "Could not load the T002 NewUserSlide template."
    }, { status: 500 });
  }
}
