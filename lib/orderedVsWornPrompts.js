export const ORDERED_VS_WORN_POST_COUNTS = [1, 2, 4, 7, 8];

const MODEL_PROFILE = "Use the same fictional adult woman in each image for this video, with long dark brown hair, simple black glasses, natural makeup, and realistic adult body proportions. Keep her leg length natural and proportional to her torso, with realistic knees, calves, ankles, and feet. Never elongate, stretch, or distort her legs or body. She is an invented AI model, not a real identifiable person.";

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
    "Create the photo without text, then add this exact two line text as a sharp native text overlay: " + JSON.stringify("CODE:\n" + String(product.code || "").trim()) + ". Match the supplied style closely, using a very large, bold fashion editorial serif with heavy rounded strokes and distinctive bracketed serifs. Set it in a solid dark espresso brown, almost black. Place the two line block in the empty space on the right beside the model or garment, around shoulder or torso height. Keep both lines left aligned and close together. Make the type large and immediately readable, about 90 pixels high at 1080 by 1920, scaling the block only as needed to fit the product code. Preserve the product code exactly as it appears in Google Sheets. Let the text sit directly on the photo with no background shape, box, border, panel, badge, or pill. Use no shadow, or only a barely visible soft shadow if needed. Keep the garment, face, and hands unobstructed. For bed style, put the text in clear space beside the laid out garment. Do not ask image generation to draw the text.",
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
  const newUserSlideFiles = posts.map((post) => ({
    videoNumber: Number(post.postNumber),
    path: `p${post.postNumber}/p${post.postNumber}-8.png`
  }));
  const mapping = entries.map((entry) => entry.id + ": " + entry.path + "/PROMPT.txt to " + entry.output).join("\n");
  const master = [
    "SHEIN AFFILIATE IMAGE GENERATION MASTER PROMPT",
    "SOURCE AUTHORITY",
    "Use only the ZIP file attached to the current request, the PROMPTS.txt supplied with that ZIP, and the instructions in the current request. Never use conversation memory, previous chats, saved Library files, previous generated images, old workspace folders, cached extractions, or assumptions as source material.",
    "Before creating anything, identify the exact ZIP attached to the current request. Open and inspect that archive directly. Do not assume that a folder with the same name or structure is an extraction of the current ZIP. Extract the archive into a new empty working folder. Confirm that every source file used comes from inside that exact archive.",
    "Read PROMPTS.txt in full. Read every prompt, product data file, reference image, template, and readme in every post and product folder. Use all relevant files from the archive. Keep every product matched only with the files inside its own folder. Never mix products between folders.",
    "If the current ZIP or a required file cannot be opened, stop and request the missing attachment. Never substitute an older local copy.",
    "OUTPUTS",
    "Create exactly seven generated images for each post. Each post contains one COVER followed by three pairs. Each pair contains one ORDERED image and its matching REAL image for one distinct product.",
    "Follow the output paths and filenames specified in the current request exactly. Preserve the post order and product order from the archive. Save each generated image as a PNG at exactly 1080 by 1920 pixels in portrait 9:16. Include the seven generated images and the fixed T002 NewUserSlide listed below in the output ZIP, using the requested post folders and filenames.",
    "T002 NEW USERSLIDE — FIXED FINAL IMAGE",
    "The source ZIP already contains the original T002 NewUserSlide PNG for each post at the following paths:",
    ...newUserSlideFiles.map((file) => `POST ${file.videoNumber}: ${file.path}`),
    "This is a supplied finished image, not an image-generation prompt. Do not send it to image generation or image editing. Copy the PNG unchanged into the finished ZIP at the same path, as the final image for that post. Do not resize, convert, redraw, retouch, or replace it.",
    "COVER",
    "Generate the photo background with image generation, using the COVER reference image and COVER prompt from the same post folder. Show the fictional adult fashion creator and preserve the referenced garment's color, pattern, fabric appearance, cut, proportions, neckline, sleeves, buttons, and construction. Keep the garment fully visible. Keep the model's anatomy natural and proportional. Her legs must have realistic adult length relative to her torso, with natural knees, calves, ankles, and feet. Never elongate, stretch, or distort her legs or overall body proportions.",
    "Add the title afterward as crisp native text. Use this exact wording: What I ordered from SHEIN vs what it looks like on me. Center the complete title block horizontally and vertically across the model's torso and waist. Use large, bold, condensed uppercase text. Keep every line to three words or fewer. Put SHEIN alone on its own line and make SHEIN white. Put VS alone on its own line. Make every other word soft pastel baby yellow. Add no other text.",
    "ORDERED",
    "Build each ORDERED image by compositing the exact TEMPLATE 1 and REFERENCE 1 files from that same ORDERED folder. TEMPLATE 1 is the full page layout and is the source of truth for the page design. Do not replace it with a different template, redesign it, or create a new shopping page.",
    "Preserve the template's layout, proportions, navigation, icons, image counter, price area, title area, rating, color row, swatch, favorite control, and purchase button. Replace only the visible placeholders. Place the supplied original product photo in the template's product image area as an untouched raster layer. Do not generate, redraw, retouch, recolor, crop, or replace the supplied photo. Scale it proportionally to fit its image area.",
    "Replace the search placeholder with a short search term based on the visible garment. Replace the image label with a short factual color or garment description. Replace the image counter with a plausible image count. Replace the price, original price, product title, rating, review count, and color variant in their matching template positions. Use the currency listed in that product folder's PRODUCTS.json. Invent the product title, price, original price, discount, rating, and review count based on the visible garment. Do not copy the database product name, product code, or listed price. Make the discount mathematically consistent with the two prices.",
    "Keep the template's original static graphics and interface details unchanged. Remove all placeholder brackets by replacing them with final content. Do not add a banner unless that exact template contains one. Do not add an AI disclosure, watermark, creator handle, designer line, or extra claim unless the current request explicitly requires it.",
    "REAL",
    "Generate each REAL photo background with image generation, using the matching REAL reference image and prompt from that product folder. Keep the same fictional adult woman across the COVER and REAL images for that post. Preserve the exact garment color, pattern, proportions, construction, and visible details from the matching reference. Keep the garment visible and leave open space beside the model for the code. Keep the model's anatomy natural and proportional. Her legs must have realistic adult length relative to her torso, with natural knees, calves, ankles, and feet. Never elongate, stretch, or distort her legs or overall body proportions.",
    "Add the code afterward as crisp native text. Read the exact product code from the matching PRODUCTS.json. Preserve every character and its capitalization. Use two lines, CODE: on the first line and the unchanged product code on the second line. Use a very large, bold fashion editorial serif with heavy rounded strokes and bracketed serifs. Use solid dark espresso brown, almost black. Place the left aligned text block in open space beside the model around shoulder or torso height. Use tight line spacing and about 90 pixels high at 1080 by 1920, scaling only as needed to fit. Put the text directly on the image with no background shape, box, border, panel, badge, pill, or visible shadow. Add no other text, labels, prices, logos, or watermark.",
    "FINAL CHECK",
    "Before packaging, verify that every post has exactly seven generated images and one unchanged T002 NewUserSlide as its final image. Verify that every ORDERED image uses the template and original product photo from its matching folder. Verify that each REAL image shows the exact code belonging to its matching ORDERED image. Verify the cover title, generated image dimensions, folder names, and output filenames. Then place all eight images in one ZIP.",
    "Do not claim that a file was checked unless you opened or inspected it directly."
  ].join("\n\n");
  const all = entries.map((entry) => entry.id + ": " + entry.path + "/PROMPT.txt to " + entry.output + "\n\n" + entry.prompt.trim()).join("\n\n\n");
  return { master, all, entries, newUserSlideFiles };
}
