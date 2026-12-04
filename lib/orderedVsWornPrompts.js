export const ORDERED_VS_WORN_VIDEO_COUNTS = [1, 2, 4, 7, 8];

const MODEL_PROFILE = "Use the same fictional adult woman in each image for this video, with long dark brown hair, simple black glasses, natural makeup, and realistic body proportions. She is an invented AI model, not a real identifiable person.";

function makeCoverPrompt(product, presentation) {
  const title = presentation === "model"
    ? "What I ordered from SHEIN vs what it looks like on me"
    : "What I ordered from SHEIN vs how it looks in real life";
  const visual = presentation === "model"
    ? "Create a candid full body mirror selfie in a softly lit, lived in bedroom. Show the fictional adult fashion creator wearing the exact referenced garment. Keep the phone partly over the face, natural posture, natural body proportions, and an authentic casual creator photo feeling. " + MODEL_PROFILE
    : "Photograph directly above a softly lit, lightly rumpled neutral bed. Lay the exact referenced garment naturally with small fabric creases and comfortable space around it. Show no people, body parts, mannequin, or hanger.";
  return [
    "Create an original vertical 9:16 fashion cover, 1080 by 1920 pixels.",
    visual,
    "Use REFERENCE 1 as the source for the garment. Preserve its exact colour, pattern, fabric appearance, cut, length, neckline, sleeves, buttons, and visible construction. Do not invent garment details.",
    "Overlay this exact title, with SHEIN emphasized in a soft yellow accent: " + quote(title) + ". Use large, readable white typography and keep the text clear of the garment.",
    "The only visible text is the exact title above. Do not add labels, disclaimers, watermarks, product codes, prices, reviews, or other text."
  ].join("\n\n");
}

function makeOrderedPrompt(product) {
  const currency = String(product.currency || "EUR").trim().toUpperCase();
  return [
    "Create a vertical 9:16 SHEIN mobile product page image at 1080 by 1920 pixels.",
    "REFERENCE 1 is the real SHEIN product photograph from the Google Sheets image URL. Place that exact original image directly into the large hero image area. Preserve every original pixel, including the model, pose, clothing, background, crop, and lighting. Do not redraw, retouch, crop, replace, restyle, or generate anything inside this product photograph. Scale the complete original image proportionally to fit the hero area.",
    "Follow this layout precisely: a white navigation bar across the top occupying about 6 percent of the canvas, the unchanged REFERENCE 1 photo directly below occupying about 66 percent, the unchanged TEMPLATE 1 banner directly below the photo occupying about 5 percent, and the product information area below occupying the remaining 23 percent.",
    "The top navigation has a back icon, the SHEIN wordmark, search, cart, share, and more icons. Keep the nav clean, white, and aligned in one horizontal row.",
    "Use TEMPLATE 1 as the exact full width banner between the hero photo and product information. Insert the supplied banner image unchanged at its original proportions. Preserve its lavender colour, Trends logo, and Fashion for Everyone tagline exactly. Do not redraw it or move it to another section.",
    "In the bottom information area, show the SHEIN brand, a concise product name invented from the visible garment, a plausible invented price in " + currency + ", a star rating between 4.5 and 5.0, and a believable invented review count. Make these invented details fit the visible garment. Do not copy the product name, code, or database price from PRODUCTS.json.",
    "Keep the product name, price, star rating, and review count aligned in a compact SHEIN style product details layout. Use a white background, black text, and the orange price accent. Do not add discounts or other product claims.",
    "Show no AI labels, disclaimers, watermarks, placeholder labels, or extra text. The only generated text is the SHEIN navigation, brand, invented product name, invented price, rating, and review count.",
    "Use PRODUCTS.json only to associate REFERENCE 1 and TEMPLATE 1 with the correct product. Never use database text as visible product information."
  ].join("\n\n");
}

function makeResultPrompt(product, presentation) {
  const scene = presentation === "model"
    ? "Create a realistic full body mirror selfie of the same fictional adult woman from the cover, in a softly lit lived in bedroom. " + MODEL_PROFILE + " She is wearing the exact garment from REFERENCE 1. Keep the garment fully visible and do not let accessories or other clothes cover it. Use natural fabric folds, an ordinary camera perspective, and a relaxed pose."
    : "Photograph directly above a softly lit, lightly rumpled neutral bed. Lay the exact garment from REFERENCE 1 naturally on the bedding with small creases and slight asymmetry. Keep the full garment visible with space around it. Show no people, body parts, mannequin, or hanger.";
  return [
    "Create an original vertical 9:16 fashion image, 1080 by 1920 pixels.",
    scene,
    "Treat REFERENCE 1 as the source of truth for the garment. Preserve the exact colour, pattern, fabric appearance, cut, length, neckline, sleeves, buttons, and visible construction. Do not redesign, simplify, or invent product details.",
    "No text, labels, product code, price, logos, watermark, or shopping interface.",
  ].join("\n\n");
}

export function generateOrderedVsWornVideos(products, presentation, templateImageUrl) {
  if (!Array.isArray(products) || !products.length) {
    throw new Error("No suitable clothing products were selected.");
  }
  if (!templateImageUrl) throw new Error("The T001 banner template image is required.");
  const style = presentation === "bed" ? "bed" : "model";
  return products.map((product, index) => {
    const prompts = [
      makeCoverPrompt(product, style),
      makeOrderedPrompt(product),
      makeResultPrompt(product, style)
    ];
    return {
      videoNumber: index + 1,
      presentation: style,
      product,
      prompts,
      images: [
        { folder: "COVER", prompt: prompts[0], products: [product] },
        { folder: "ORDERED", prompt: prompts[1], products: [product], templateUrl: templateImageUrl },
        { folder: style === "model" ? "ON ME" : "ON BED", prompt: prompts[2], products: [product] }
      ]
    };
  });
}

export function createOrderedVsWornPromptFiles(videos) {
  const entries = videos.flatMap((video) => video.images.map((image, index) => ({
    id: "V" + video.videoNumber + " " + image.folder,
    path: "VIDEO " + video.videoNumber + "/" + image.folder,
    output: "v" + video.videoNumber + "/v" + video.videoNumber + "-" + (index + 1) + ".png",
    prompt: image.prompt
  })));
  const mapping = entries.map((entry) => entry.id + ": " + entry.path + "/PROMPT.txt to " + entry.output).join("\n");
  const master = [
    "Use the uploaded ZIP and PROMPTS.txt to create every finished image.",
    "Create one original AI generated image for each prompt folder. Use only the reference image and PRODUCTS.json in that folder. The reference image comes from the Google Sheets product database and is the source of truth for the garment. Never mix products between folders.",
    "Create every image in portrait 9:16 at 1080 by 1920 pixels. Keep garment colours, patterns, proportions, construction, and visible details faithful to the reference.",
    "The COVER is a short form fashion cover with the exact title in its prompt. The ORDERED image follows the exact page layout in its prompt. Use REFERENCE 1 as the untouched original SHEIN product photo. Do not redraw, crop, retouch, replace, or generate the photo. Place TEMPLATE 1 unchanged as the full width lavender banner between the photo and the product details. Invent a believable product name, price in the currency specified in PRODUCTS.json, rating, and review count from the visible item. Do not copy the database product name or price. Do not add any visible AI label, disclaimer, or watermark. The final image is either a fictional adult AI model wearing the garment or a natural bed flatlay, as stated in its prompt.",
    "Follow this output mapping exactly:",
    mapping,
    "Save every image as a PNG with the filename shown above. Check that the ORDERED page uses the original product photo and banner without changes, follows the stated layout, and has legible invented product details. Return all images in one ZIP with the v folders and filenames above."
  ].join("\n\n");
  const all = entries.map((entry) => entry.id + ": " + entry.path + "/PROMPT.txt to " + entry.output + "\n\n" + entry.prompt.trim()).join("\n\n\n");
  return { master, all, entries };
}
