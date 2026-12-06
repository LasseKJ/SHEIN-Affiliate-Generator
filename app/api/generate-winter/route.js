import { NextResponse } from "next/server";
import { generateWinterVideos } from "../../../lib/winterOutfits";
import { getNewUserSlideTemplate } from "../../../lib/googleSheetsClothing";
import { MAX_WINTER_POST_COUNT } from "../../../lib/winterConfig";
import { createWinterPrompts, createWinterCoverPrompt } from "../../../lib/winterPrompts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function serializeProduct(product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    code: product.code,
    imageUrl: product.imageUrl,
    price: product.price,
    currency: product.currency
  };
}

export async function POST(request) {
  try {
    const body = await request.json();
    const category = body?.category || "";
    const postCount = Number(body?.postCount ?? body?.videoCount ?? 1);
    if (category !== "Winter") throw new Error("There is only Winter support in this route.");
    if (!Number.isInteger(postCount) || postCount < 1 || postCount > MAX_WINTER_POST_COUNT) {
      throw new Error(`Choose a whole number from 1 to ${MAX_WINTER_POST_COUNT} posts.`);
    }

    const videos = await generateWinterVideos(postCount);
    const newUserSlideTemplate = await getNewUserSlideTemplate();
    const results = videos.map(video => {
      const outfits = video.outfits.map((outfit, outfitIndex) => {
        const prompts = createWinterPrompts(outfit, outfitIndex * 2 + 1);
        return {
          outfitNumber: outfitIndex + 1,
          imageNumbers: { model: outfitIndex * 2 + 2, flatLay: outfitIndex * 2 + 3 },
          modelPrompt: prompts.model,
          flatLayPrompt: prompts.flatLay,
          products: {
            shoe: serializeProduct(outfit.shoe),
            top: serializeProduct(outfit.top),
            bottom: serializeProduct(outfit.bottom),
            accessory: serializeProduct(outfit.accessory)
          }
        };
      });
      const coverProducts = outfits.flatMap(outfit => [
        outfit.products.top,
        outfit.products.bottom,
        outfit.products.accessory
      ]);
      const coverPrompt = createWinterCoverPrompt(video.outfits);
      return {
        videoNumber: video.videoNumber,
        prompts: [
          coverPrompt,
          ...outfits.flatMap(outfit => [outfit.modelPrompt, outfit.flatLayPrompt])
        ],
        coverPrompt,
        coverProducts,
        outfits
      };
    });

    return NextResponse.json({
      success: true,
      category: "Winter",
      videoCount: results.length,
      totalVideos: results.length,
      totalImages: results.length * 6,
      totalPrompts: results.length * 5,
      newUserSlideTemplate: serializeProduct(newUserSlideTemplate),
      videos: results
    });
  } catch (error) {
    console.error("Winter clothing prompt generation failed:", error);
    return NextResponse.json({
      success: false,
      error: error?.message || "Could not generate Winter outfits."
    }, { status: 500 });
  }
}
