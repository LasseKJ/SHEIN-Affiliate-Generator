export const ORDERED_VS_WORN_VIDEO_COUNTS = [1, 2, 4, 7, 8];

const MODEL_PROFILE = "Use the same fictional adult woman in each image for this video, with long dark brown hair, simple black glasses, natural makeup, and realistic body proportions. She is an invented AI model, not a real identifiable person.";

function quote(value) {
  return JSON.stringify(String(value || "").trim());
}

function productFacts(product) {
  const price = [product.price, product.currency].filter(Boolean).join(" ");
  return [
    "Product name: " + quote(product.name),
    "Product code: " + quote(product.code),
    "Product category: " + quote(product.category),
    "Database price: " + quote(price || "No price supplied")
  ].join("\n");
}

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
    "Add a small, readable AI GENERATED label in a corner. Do not add any other text, product code, price, review, discount, or logo.",
    productFacts(product)
  ].join("\n\n");
}

function makeOrderedPrompt(product) {
  const currency = String(product.currency || "EUR").trim().toUpperCase();
  return [
    "Create a vertical 9:16 AI generated mobile fashion shopping page mockup inspired by the uploaded shopping screenshot. This is a fictional AI mockup, not a real product listing.",
    "Use REFERENCE 1 as the exact product image source. Recreate the garment faithfully, preserving its colour, pattern, silhouette, fabric appearance, proportions, and visible details.",
    "Use TEMPLATE 1 as the exact horizontal affiliate banner asset. Place it edge to edge in the lower product information area, matching the layout of the reference shopping page. Preserve the supplied banner image, its lavender colour, logo, and tagline exactly. Do not redraw, recolour, replace, or add text to the banner.",
    "Look at the garment in REFERENCE 1 and invent a concise, believable product name, a plausible price in " + currency + ", a rating between 4.5 and 5.0, and a realistic review count. Base these invented details on the item's visible style and type. Do not copy the product name, code, or price from PRODUCTS.json. These details are fictional and the page must be clearly labelled AI MOCKUP.",
    "Include a SHEIN wordmark, the invented product name, invented price, rating, review count, and a small visible AI MOCKUP label. Do not invent discounts, shipping promises, stock information, or other claims. Keep all interface text legible and away from the product image.",
    "Use PRODUCTS.json only to confirm that REFERENCE 1 is the intended product image. Do not copy its actual product name, code, or database price into the generated page."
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
    productFacts(product)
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
    "The COVER is a short form fashion cover with the exact title in its prompt. The ORDERED image is a clearly marked fictional AI shopping page mockup. Its folder contains TEMPLATE 1, the exact affiliate banner asset from the active T001 row in Google Sheets. Place that asset unchanged in the page. Invent a believable product name, price, rating, and review count from the product image, then mark the page AI MOCKUP. Do not copy the actual product name or price from PRODUCTS.json. The final image is either a fictional adult AI model wearing the garment or a natural bed flatlay, as stated in its prompt.",
    "Follow this output mapping exactly:",
    mapping,
    "Save every image as a PNG with the filename shown above. Check that the cover text is spelled correctly, the shopping page is visibly labelled AI MOCKUP, and the garment matches its reference. Return all images in one ZIP with the v folders and filenames above."
  ].join("\n\n");
  const all = entries.map((entry) => entry.id + ": " + entry.path + "/PROMPT.txt to " + entry.output + "\n\n" + entry.prompt.trim()).join("\n\n\n");
  return { master, all, entries };
}
