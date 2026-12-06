const PRODUCT_FIELDS = {
  shoe: "SHOE",
  top: "TOP",
  bottom: "BOTTOM",
  accessory: "ACCESSORY"
};

function safeFilePart(value) {
  return String(value || "product")
    .trim()
    .replace(/[^a-zA-Z0-9æøåÆØÅ]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function safeCode(value) {
  return String(value || "UNKNOWN")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "");
}

function productFilename(imageNumber, product) {
  return `B${imageNumber}-Winter-${safeFilePart(product.name)}-${safeCode(product.code)}.jpg`;
}

function productDetails(product, label, imageNumber) {
  return `
${label}
Product Name: ${product.name}
Product Code: ${product.code}
Filename: ${productFilename(imageNumber, product)}
Price: ${product.price} ${product.currency}
`;
}

export function createWinterModelPrompt(outfit, imageNumber) {
  return `
Create a realistic vertical 9:16 fashion photo using the four provided product reference images.

The four provided products are the ONLY clothing and accessory items that should be used.

${productDetails(
  outfit.shoe,
  PRODUCT_FIELDS.shoe,
  imageNumber
)}

${productDetails(
  outfit.top,
  PRODUCT_FIELDS.top,
  imageNumber
)}

${productDetails(
  outfit.bottom,
  PRODUCT_FIELDS.bottom,
  imageNumber
)}

${productDetails(
  outfit.accessory,
  PRODUCT_FIELDS.accessory,
  imageNumber
)}

IMPORTANT PRODUCT FIDELITY RULES:

Use the exact four products shown in the reference images.

Do not replace any product with a similar item.

Do not change the colors, patterns, materials, shape, design, length, proportions, logos, prints or details of any product.

The shoes must match the provided shoe reference.

The top must match the provided top reference.

The bottom must match the provided bottom reference.

The accessory must match the provided accessory reference.

Do not add additional clothing or accessories that are not provided.

BOOT AND TROUSER STYLING:

When the shoe is a boot, keep every trouser leg fully outside the boot shaft. The trouser hem must rest naturally over the top edge of the boot or just above it, so the boot shaft remains visibly outside the pants. Never tuck, insert, feed or depict any part of the pants inside a boot, and never let the pants disappear into the boot opening. Show both boot-and-hem boundaries clearly while preserving the exact pants and boots from their references.

SCENE:

Create a realistic adult female fashion model wearing the complete winter outfit.

She is taking a natural mirror selfie with a smartphone.

FACE AND LIGHTING STYLE:

The smartphone must completely hide the model's face in the mirror. No eyes, nose, mouth or identifiable facial details may be visible in any image.

Match the darker mood of the style references: dim warm indoor ambient light, soft deep shadows, muted brown, taupe and beige tones, subdued highlights and a slightly underexposed editorial look. Do not use bright daylight, high-key lighting or washed-out colors. Keep the outfit and exact product colors and details clearly visible.

Keep realistic adult human anatomy and natural body proportions. Legs must be a natural length relative to the torso and head: never elongate the thighs, shins or overall legs, raise the hips unnaturally, shorten the torso or shrink the head to create a taller silhouette. Keep knees, hips and ankles in anatomically plausible positions. Use a level camera at normal chest height with natural perspective; no low-angle, ultra-wide-angle or perspective stretching that makes the legs look longer. Fit the full body into the vertical frame by moving the camera back and leaving space around the model, never by stretching the body or clothing. Check and correct body proportions before delivering the image.

The entire outfit should be clearly visible from head to shoes.

The pose should look natural and effortless, like a real fashion post on Instagram or Pinterest.

Use a beautiful aesthetic winter fashion environment.

The setting should feel warm, cozy, stylish and realistic.

Use a high quality smartphone photography look under dim, warm indoor ambient lighting with soft deep shadows.

The image should look like a genuine fashion photo rather than an AI generated image.

The clothing must remain the main focus.

Do not add text.

Do not add product codes.

Do not add prices.

Do not add watermarks.

Do not add logos or graphics that are not present on the original products.

Output format: vertical 9:16.
`;
}

export function createWinterFlatLayPrompt(outfit, imageNumber) {
  return `
Create a realistic vertical 9:16 fashion flat lay using the exact four products from the provided reference images.

The four products are:

${productDetails(
  outfit.shoe,
  PRODUCT_FIELDS.shoe,
  imageNumber
)}

${productDetails(
  outfit.top,
  PRODUCT_FIELDS.top,
  imageNumber
)}

${productDetails(
  outfit.bottom,
  PRODUCT_FIELDS.bottom,
  imageNumber
)}

${productDetails(
  outfit.accessory,
  PRODUCT_FIELDS.accessory,
  imageNumber
)}

IMPORTANT:

Use the exact same four products from the reference images.

This image must represent the exact outfit from the corresponding model image.

Do not replace, redesign or modify any product.

Do not change colors, patterns, materials, shapes, proportions or details.

STYLE AND COMPOSITION:

Create one natural winter outfit flat lay on a soft cream or warm ivory bed, matching the cozy editorial style of the supplied example.

Photograph the scene directly from above in one realistic shot. Show subtle folds in the duvet and soft pillows entering from the upper corners.

Use warm neutral color grading, natural window light, gentle shadows and realistic fabric and leather textures.

Arrange the top and bottom in the upper half, with the shoes and accessory below. Adapt the placement to the actual four products so every complete item is clearly visible and each code has room.

Keep the placement casually styled and visually balanced, with clear space between products. No grid, product cards, cutout appearance, white studio backdrop or extra decorative objects.

Keep all important parts inside the vertical 9:16 frame. The bed must fill the entire background with no borders.

PRODUCT CODES:

Place each exact Product Code directly on its corresponding product, centered over a clear area of that item. Use large bold white sans-serif lettering with a thin black outline, like the example. Keep every code legible without hiding the product's distinctive features.

Shoe code:
${outfit.shoe.code}

Top code:
${outfit.top.code}

Bottom code:
${outfit.bottom.code}

Accessory code:
${outfit.accessory.code}

The product codes must be clearly readable and appear exactly once each. Check every letter and digit against the codes above.

Do not invent or modify any product code.

Do not display product names.

Do not display prices.

Do not display any text other than the four exact product codes.

Do not add watermarks.

Do not add decorative graphics.

The result should look like a genuine cozy fashion photograph on a bed with clear overlaid product codes.

Output format: vertical 9:16.
`;
}


export function createWinterCoverPrompt(outfits) {
  const coverProducts = outfits.flatMap(outfit => [outfit.top, outfit.bottom, outfit.accessory]);
  const productReferenceText = coverProducts
    .map((product, index) => `Product ${index + 1}: ${product.name} | Product Code: ${product.code} | Filename: ${productFilename(index + 1, product)}`)
    .join("\n");
  const productCount = coverProducts.length;

  return `
Create a vertical 9:16 winter fashion editorial cover featuring exactly ${productCount} items from the uploaded references.

Create a vertical 9:16 premium winter fashion editorial cover in a realistic overhead flat-lay style. Use softly rumpled warm ivory and cream bedding as the full background, with tactile fabric texture and gentle natural folds.

Arrange the exact referenced garments and accessories in a loose, balanced composition around the center, keeping every item recognizable and substantially visible. Preserve each product's real color and details; let the styling around them draw from espresso and chocolate brown, charcoal grey, deep wine burgundy, warm cream, muted antique gold, and subtle evergreen. Leave generous calm space in the middle for the title.

Add only restrained seasonal details near the outer edges, such as a few evergreen sprigs and small deep-red berries. Any decorative fabric or props must stay subtle and clearly separate from the listed products; do not make them look like additional clothing or accessories. Use warm diffused light, soft dimensional shadows, and rich but natural color grading for an elegant, cozy vintage fashion-catalogue mood. Avoid a stark white studio look, cool blue lighting, clutter, or overly bright holiday colors. No grid, product cards, borders, or separate frames.

Add the exact title “Winter shein outfits” in a large, refined deep-burgundy serif font, split across two lines if needed. Center it horizontally and vertically in the 9:16 image, with clear ivory space behind the lettering. Arrange products around the title so none overlap it and keep the text comfortably inside the safe margins.

PRODUCT REFERENCES:
${productReferenceText}

Use every listed reference exactly once. Preserve the actual product shape, color, material, pattern and details. Do not add, replace, omit, duplicate, merge or distort products. No people or models. No other text, product codes, prices, logos or watermarks. Output one finished vertical 9:16 image.
`;
}

export function createWinterPrompts(outfit, imageNumber) {
  return {
    model: createWinterModelPrompt(outfit, imageNumber),
    flatLay: createWinterFlatLayPrompt(outfit, imageNumber)
  };
}
