import { DRESS_VIDEO_COUNTS, generateDressVideos } from "./dressPrompts.js";

export const WEDDING_VIDEO_COUNTS = DRESS_VIDEO_COUNTS;

export const WEDDING_MASTER_GUIDANCE = `WEDDING IMAGE STYLE:
Make every image a natural, photorealistic 9:16 photograph with realistic fabric, lighting and proportions. Individual dress images should look like candid smartphone photos. Preserve each supplied wedding dress exactly, including its actual colour, fabric, neckline, sleeves or straps, silhouette, length, lace, beadwork, seams and construction. Never assume a dress is white or ivory, and do not redesign, recolour or embellish it.

COVER:
The COVER uses all three exact dress references as garments only. Lay the three full dresses flat on softly rumpled warm ivory bedding, photographed directly from above in gentle window sunlight. Arrange the dresses around a large clear central space for the title. Scale and position each dress so the entire garment, including its hem or train, fits inside the image; arrange them diagonally along the edges if needed. Do not include any person, body part, model, mannequin, dress form or hanger. Center the exact title on four lines: Wedding / Dresses / From / SHEIN. Add one slim, elegant dark-charcoal arrow pointing right just beneath the title. The title is the only text on the cover; do not show product codes there.

INDIVIDUAL DRESS IMAGES:
Each IMAGE uses its single exact reference dress on one normal-weight adult woman with an average build, not plus-size, taking a casual full-length mirror selfie in a simple indoor fitting room. The phone covers most of her face. Make it feel like a candid phone photo with soft natural window light, slight natural grain and relaxed, imperfect framing, not a polished fashion campaign. Keep the whole dress and hem visible. Put that image's exact product code in moderately large, bold black monospaced text with no background, badge, outline or shadow, on clear wall space at the right side around mid-height. Make it readable on a phone. The code is the only text on an individual image. Do not let it cover the woman or dress.`;

const WEDDING_MODEL_STYLE = `Create a natural, photorealistic vertical 9:16 smartphone photograph, 1080 x 1920 pixels. Show one normal-weight adult woman with an average build, not plus-size, wearing the exact wedding dress from the supplied product reference and taking a casual full-length mirror selfie. Make the image feel like a real fitting-room phone photo, not an AI fashion campaign.

SETTING AND POSE:
Place her in a simple, ordinary bridal fitting room with a full-length mirror, warm neutral walls, a wood floor, soft window light and a plain curtain. A small bench may appear at the edge of the frame. Keep the room believable and uncluttered. Use a relaxed, slightly imperfect stance and natural smartphone framing. The smartphone must be held naturally in front of the mirror and cover most of her face. Keep the full figure, entire dress and hem visible in the mirror.

EXACT DRESS:
Preserve the exact dress in the reference, including its original colour, fabric, neckline, sleeves or straps, silhouette, length, seams, lace, beadwork, print and all visible details. Never assume the dress is white or ivory. Do not redesign, recolour, simplify, add details to or replace the dress. Do not add a veil, train, bouquet or jewellery unless it is part of the reference product.

PRODUCT CODE:
Place the exact product code from the image-specific instruction as plain black text on the clear wall area to the right of the woman, around the vertical middle of the image. Use bold, readable, monospaced code-like lettering. Do not place it over the woman or dress. No background, badge, box, outline or shadow. Keep every character exact and phone-readable. This code is the only text permitted on an individual product image.

Use realistic skin, fabric and lighting, natural hands and body proportions, soft shadows and slight phone-camera grain. Avoid glamour retouching, studio lighting, perfect campaign poses, plastic-looking skin, distorted reflections, extra people, extra dresses, mannequins, cropped hems, text, logos and watermarks.`;

function createWeddingVideo(dresses, videoNumber) {
  const cover = {
    folder: "COVER",
    products: dresses,
    prompt: `Create a photorealistic vertical 9:16 wedding-dress cover, 1080 x 1920 pixels, photographed directly from above as a flat lay.

Use exactly the three uploaded product references, but render only the gowns as garments. Do not include the people or backgrounds from the product photos. Preserve each exact dress, including its actual colour, cut, lace, fabric and construction. Lay all three dresses flat on softly rumpled warm ivory bedding, with gentle natural window sunlight and realistic folds. Arrange them around a generous clear space in the center for the title. Scale and position each dress so its entire shape, including hem or train, fits within the image. Arrange the dresses diagonally around the edges if needed; do not crop them or let them cover the title.

In the center, render exactly this title with these four line breaks, in large, elegant dark-charcoal serif typography:
Wedding
Dresses
From
SHEIN

Place one slim, graceful, slightly curved dark-charcoal arrow pointing to the right directly beneath the title. Make the arrow clearly visible but understated. The title is the only text on the cover; do not add product codes. Use SHEIN as text only, not a separate logo graphic.

Warm, authentic flat-lay fashion photography with soft shadows and natural fabric texture. No people, faces, body parts, mannequins, dress forms, hangers, extra accessories, prices, claims, other text or watermark.`
  };

  const slides = dresses.map((dress, index) => ({
    folder: `IMAGE ${index + 1}`,
    products: [dress],
    prompt: `Use REFERENCE-1 as the exact product reference. Show one adult woman wearing this exact wedding dress and taking a casual full-length mirror selfie in a simple indoor fitting room. The smartphone should cover most of her face. Keep the entire dress and hem visible. Preserve the dress design exactly; do not assume it is white or ivory.

Place the exact product code ${dress.code} as bold, plain black monospaced text with no background, badge, outline or shadow on clear wall space at the right side around mid-height. Do not cover the woman or dress. The code is the only text permitted on this image.

${WEDDING_MODEL_STYLE}`
  }));

  return { videoNumber, images: [cover, ...slides] };
}

export function generateWeddingVideos(products, videoCount) {
  const count = Number(videoCount);
  if (!WEDDING_VIDEO_COUNTS.includes(count)) {
    throw new Error("Vælg 1, 2, 4, 7 (Week) eller 8 videoer.");
  }
  return generateDressVideos(products, count).map((video) =>
    createWeddingVideo(video.images[0].products, video.videoNumber)
  );
}

export function createWeddingPromptFiles(videos) {
  const entries = videos.flatMap(({ videoNumber, images }) => images.map(({ folder, prompt }, index) => ({
    path: `VIDEO ${videoNumber}/${folder}`,
    output: `v${videoNumber}/v${videoNumber}-${index + 1}.png`,
    prompt
  })));
  return {
    master: `Create all ${entries.length} wedding-dress images from the uploaded product references and prompts. Follow the WEDDING IMAGE STYLE instructions below and each PROMPT.txt exactly. Keep each product reference in its own folder; never mix dresses between prompts. Preserve the real colour and design of every dress.

${WEDDING_MASTER_GUIDANCE}

Save the images in this order and with these filenames:
${entries.map(({ path, output }) => `${path} → ${output}`).join("\n")}

Check that all ${entries.length} images are included and return one ZIP file as a clickable download link.`,
    all: entries.map(({ path, output, prompt }) => `${path} → ${output}\n\n${prompt}`).join("\n\n\n")
  };
}
