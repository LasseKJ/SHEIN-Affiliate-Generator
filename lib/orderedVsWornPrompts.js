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
    "Overlay this exact title, with SHEIN emphasized in a soft yellow accent: " + JSON.stringify(title) + ". Use large, readable white typography and keep the text clear of the garment.",
    "The only visible text is the exact title above. Do not add labels, disclaimers, watermarks, product codes, prices, reviews, or other text."
  ].join("\n\n");
}

function makeOrderedPrompt(product) {
  const currency = String(product.currency || "EUR").trim().toUpperCase();
  return [
    "Build a portrait 9:16 SHEIN mobile shopping page at exactly 1080 by 1920 pixels as a precise image composite. Render the interface with code or an image editor, then export a PNG. Do not generate the complete page as a new image.",
    "REFERENCE 1 is the real SHEIN product photo from the Google Sheets image URL. Insert that exact supplied file as an untouched raster layer. Do not send this layer through image generation, redraw it, crop it, retouch it, replace it, extend it, or change its model, pose, clothing, background, or lighting. Keep the whole photo visible and scale it proportionally to fit its area.",
    "Match the template's vertical order and proportions: white mobile navigation at the top, 5 percent of the canvas; the original product photo directly below it, 73 percent; TEMPLATE 1 directly below the photo, 5 percent; product information at the bottom, 17 percent. Keep every element in its own region and in this order.",
    "Make the top navigation a single white row with a back icon, a search field containing a short garment search term, search icon, cart, share, and more icons. Keep the controls aligned like the supplied shopping page template.",
    "Paste TEMPLATE 1 as the full width lavender affiliate banner immediately below the photo and above the product information. Preserve its Trends logo and Fashion for Everyone tagline. Use the original banner file and scale it proportionally to the full canvas width. Do not redraw it, leave the banner area blank, move it, or place any other content over it.",
    "Match the template's lower information layout exactly. First show one row with the invented current price in orange, a discount badge, and an original price crossed out. Below it show the invented product title on the left, with a gold star, rating, and review count aligned on the right. Put a short designer line in gray beneath that row. Do not add a separate brand heading or move the price below the title.",
    "Inspect the visible garment in REFERENCE 1 and invent a concise product name, a plausible current price in " + currency + ", a consistent original price and discount, a rating from 4.5 to 5.0, and a believable review count. Do not copy the product name, code, or listed price from PRODUCTS.json.",
    "Only create interface graphics and text in the navigation and product information regions. Do not put new text on the original photo or banner. Show no AI disclosure, watermark, placeholder, creator handle, or extra product claim.",
    "Use PRODUCTS.json only to associate the correct product, currency, original photo, and banner. Preserve the SHEIN photo and TEMPLATE 1 banner as supplied."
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
    "Create the COVER and final outfit image with image generation. Build the ORDERED shopping page by compositing the supplied product photo and banner as untouched image layers, using code or an image editor. Never use image generation on the ORDERED page or either supplied image layer. Use only the reference image and PRODUCTS.json in each folder, and never mix products between folders.",
    "Create every image in portrait 9:16 at 1080 by 1920 pixels. Keep garment colours, patterns, proportions, construction, and visible details faithful to the reference.",
    "The COVER is a fashion cover with the exact title in its prompt. The ORDERED page is a code or image editor composite, never an image generation output. Use REFERENCE 1 as the untouched original SHEIN photo. Place TEMPLATE 1 unchanged directly below the photo. Match the template order: navigation, photo, lavender banner, price and discount row, product title with rating and review count, then designer line. Invent the product name, price in the currency in PRODUCTS.json, consistent discount and original price, rating, and review count from the visible garment. Do not copy the database product name, code, or listed price. Add no AI disclosure, watermark, placeholder, creator handle, or extra claim. The final outfit image is either a fictional adult model wearing the garment or a natural bed flatlay, as stated in its prompt.",
    "Follow this output mapping exactly:",
    mapping,
    "Save every image as a PNG with the filename shown above. Check that the ORDERED page uses the original product photo and banner without changes, follows the stated layout, and has legible invented product details. Return all images in one ZIP with the v folders and filenames above."
  ].join("\n\n");
  const all = entries.map((entry) => entry.id + ": " + entry.path + "/PROMPT.txt to " + entry.output + "\n\n" + entry.prompt.trim()).join("\n\n\n");
  return { master, all, entries };
}
