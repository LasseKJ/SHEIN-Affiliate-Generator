export const ORDERED_VS_WORN_POST_COUNTS = [1, 2, 4, 7, 8];

const MODEL_PROFILE = "Use the same fictional adult woman in each image for this video, with long dark brown hair, simple black glasses, natural makeup, and realistic body proportions. She is an invented AI model, not a real identifiable person.";

function makeCoverPrompt(product, presentation) {
  const titleLines = presentation === "model"
    ? ["WHAT I ORDERED", "FROM SHEIN", "VS", "WHAT IT LOOKS", "LIKE ON ME"]
    : ["WHAT I ORDERED", "FROM SHEIN", "VS", "HOW IT LOOKS", "IN REAL LIFE"];
  const visual = "Create a full body mirror selfie in a warm, softly lit beige bedroom. Show the same fictional adult woman with long dark brown hair and simple black glasses, holding her phone partly over her face. Include a cream bed, a leafy green plant, and a simple wooden nightstand in the background. Keep the model centered, the pose relaxed, and the referenced garment clearly visible. " + MODEL_PROFILE;
  return [
    "Create a portrait 9:16 cover at exactly 1080 by 1920 pixels. Generate the lifestyle photo first, then typeset the title as a crisp native text overlay using code or an image editor. Do not ask image generation to draw any text.",
    visual,
    "Use REFERENCE 1 as the source for the garment. Preserve its exact colour, pattern, fabric appearance, cut, length, neckline, sleeves, buttons, and visible construction. Do not invent garment details.",
    "Typeset these exact five lines: " + JSON.stringify(titleLines.join("\n")) + ". Center the full title block horizontally and vertically around the middle of the image, across the model's torso and waist. Use very large bold condensed uppercase lettering and tight line spacing. Keep every line to three words or fewer, and keep VS alone on its own line. Set all title words in soft pastel baby yellow except SHEIN, which must be white. Add only a subtle dark shadow so the letters remain clear. Do not move the title to the top or left side.",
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
    "Create the photo without text, then add this exact two line text as a sharp native text overlay: " + JSON.stringify("CODE:\\n" + String(product.code || "").trim()) + ". Match the supplied style closely, using a very large, bold fashion editorial serif with heavy rounded strokes and distinctive bracketed serifs. Set it in a solid dark espresso brown, almost black. Place the two line block in the empty space on the right beside the model or garment, around shoulder or torso height. Keep both lines left aligned and close together. Make the type large and immediately readable, about 90 pixels high at 1080 by 1920, scaling the block only as needed to fit the product code. Preserve the product code exactly as it appears in Google Sheets. Let the text sit directly on the photo with no background shape, box, border, panel, badge, or pill. Use no shadow, or only a barely visible soft shadow if needed. Keep the garment, face, and hands unobstructed. For bed style, put the text in clear space beside the laid out garment. Do not ask image generation to draw the text.",
    "Add no other text, labels, prices, logos, watermark, or shopping interface.",
  ].join("\n\n");
}

export function generateOrderedVsWornPosts(products, presentation, templateImageUrl) {
  if (!Array.isArray(products) || !products.length || products.length % 3 !== 0) {
    throw new Error("Each post requires exactly three different clothing products.");
  }
  if (!templateImageUrl) throw new Error("The T001 banner template image is required.");
  const style = presentation === "bed" ? "bed" : "model";
  const posts = [];
  for (let index = 0; index < products.length / 3; index += 1) {
    const postProducts = products.slice(index * 3, index * 3 + 3);
    const codes = postProducts.map((product) => String(product.code || "").trim().toLowerCase());
    if (new Set(codes).size !== 3) throw new Error("Every post must contain three different product codes.");
    const images = [
      { folder: "COVER", prompt: makeCoverPrompt(postProducts[0], style), products: [postProducts[0]] },
      ...postProducts.flatMap((product, itemIndex) => [
        { folder: "ORDERED " + (itemIndex + 1), prompt: makeOrderedPrompt(product), products: [product], templateUrl: templateImageUrl },
        { folder: "REAL " + (itemIndex + 1), prompt: makeResultPrompt(product, style), products: [product] }
      ])
    ];
    posts.push({
      postNumber: index + 1,
      presentation: style,
      products: postProducts,
      prompts: images.map((image) => image.prompt),
      images
    });
  }
  return posts;
}
export function createOrderedVsWornPromptFiles(posts) {
  const entries = posts.flatMap((post) => post.images.map((image, index) => ({
    id: "POST " + post.postNumber + " " + image.folder,
    path: "POST " + post.postNumber + "/" + image.folder,
    output: "p" + post.postNumber + "/p" + post.postNumber + "-" + (index + 1) + ".png",
    prompt: image.prompt
  })));
  const mapping = entries.map((entry) => entry.id + ": " + entry.path + "/PROMPT.txt to " + entry.output).join("\n");
  const master = [
    "Use the uploaded ZIP and PROMPTS.txt to create every finished image.",
    "Each post must have exactly seven images: one COVER, then an ORDERED and matching REAL image for each of three different products. Generate the COVER and REAL photo backgrounds with image generation. Add the centered cover title and the exact code on each REAL image as crisp native text overlays using code or an image editor. Build each ORDERED page by compositing its supplied product photo and banner as untouched image layers. Never generate an ORDERED page or alter either supplied layer.",
    "Create every image in portrait 9:16 at 1080 by 1920 pixels. Keep garment colours, patterns, proportions, construction, and visible details faithful to each matching reference.",
    "Center the COVER title horizontally and vertically across the model\u2019s torso and waist. Use large bold condensed uppercase text, keep each line to three words or fewer, put VS alone on its own line, and use soft pastel baby yellow for every word except SHEIN, which must be white. Add the title as crisp native text after image generation.",
    "Render the exact Google Sheets product code on every matching REAL image as two lines, with CODE: on the first line and the unchanged product code on the second. Add it as crisp native text in a very large, bold fashion editorial serif with heavy rounded strokes and distinctive bracketed serifs, matching the supplied reference style. Use solid dark espresso brown, almost black. Place the left aligned block in open space on the right beside the model, around shoulder or torso height, or beside the garment for a bed flatlay. Use tight line spacing and about 90 pixels high at 1080 by 1920, scaling only as needed to fit the code. Preserve every character of the Sheets code. Put the text directly on the image with no background shape, box, border, panel, badge, or pill. Use no shadow, or only a barely visible soft shadow if needed.",
    "For every ORDERED page, use REFERENCE 1 as the untouched original SHEIN photo. Place TEMPLATE 1 unchanged directly below the photo. Match the template order: navigation, photo, lavender banner, price and discount row, product title with rating and review count, then designer line. Invent the product name, price in the currency in PRODUCTS.json, consistent discount and original price, rating, and review count from the visible garment. Do not copy the database product name, code, or listed price. Add no AI disclosure, watermark, placeholder, creator handle, or extra claim.",
    "Use only the reference images and PRODUCTS.json in each folder, and never mix products between folders. Keep each ORDERED page and REAL image matched to the same product code.",
    "Follow this output mapping exactly:",
    mapping,
    "Save every image as a PNG with the filename shown above. Check that each post contains one cover and six matched product images, the title is centered, every REAL image has its exact product code, and every ORDERED page uses the original product photo and banner unchanged. Return all images in one ZIP with the p folders and filenames above."
  ].join("\n\n");
  const all = entries.map((entry) => entry.id + ": " + entry.path + "/PROMPT.txt to " + entry.output + "\n\n" + entry.prompt.trim()).join("\n\n\n");
  return { master, all, entries };
}
