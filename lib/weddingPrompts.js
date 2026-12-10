import { DRESS_VIDEO_COUNTS, generateDressVideos } from "./dressPrompts.js";

export const WEDDING_VIDEO_COUNTS = DRESS_VIDEO_COUNTS;

const WEDDING_MODEL_STYLE = `Create a hyperrealistic luxury bridal-fashion photograph in vertical 9:16, 1080 x 1920 pixels. Show one fictional adult woman wearing the exact wedding dress from the supplied product reference.

SETTING AND MODEL:
Place the model in an elegant wedding setting such as a romantic manor garden, a refined stone courtyard or a softly lit historic venue. Use warm natural light, a beautiful but softly blurred background and a polished editorial atmosphere that feels aspirational and realistic. Show the model full length from head to toe in a natural, confident pose with realistic anatomy and body proportions. Keep the entire dress unobstructed and make it the clear focus.

EXACT DRESS:
Preserve the exact dress in the reference, including its original colour, fabric, neckline, sleeves or straps, silhouette, length, seams, lace, beadwork, print and all visible details. Never assume the dress is white or ivory. Do not redesign, recolour, simplify, add details to or replace the dress. Do not add a veil, train, bouquet or jewellery unless it is part of the reference product.

PRODUCT CODE:
Place the exact product code from the image-specific instruction in a clean, high-contrast lower margin, away from the dress. Keep every character exact and phone-readable. This code is the only text permitted on an individual product image.

Photorealistic skin, fabric and lighting. Natural hands and proportions. No cropped hem, no extra people, no mannequin, no second dress, no collage, no illustration, no CGI appearance, no distracting props, no invented text, price, logo or watermark.`;

function createWeddingVideo(dresses, videoNumber) {
  const cover = {
    folder: "COVER",
    products: dresses,
    prompt: `Create a scroll-stopping, hyperrealistic bridal-fashion campaign cover in vertical 9:16, 1080 x 1920 pixels. The image should feel romantic, premium and immediately appealing to someone shopping for a wedding dress.

Use exactly the three uploaded product references. Show three distinct fictional adult women, each wearing the exact dress from one reference: REFERENCE-1 on the left, REFERENCE-2 in the centre and REFERENCE-3 on the right. Preserve every dress exactly, including its actual colour and design. Do not redesign, recolour, embellish or substitute any garment.

Set the scene at a refined manor garden or elegant historic wedding venue in warm natural light. Make the centre model slightly forward, with the other two angled gently toward her. Show every model full length, with all three dresses clearly visible from neckline to hem. Use natural, graceful poses and realistic anatomy. Keep faces, text and venue details secondary to the dresses. The setting should be romantic and aspirational without clutter.

Use a strong, polished editorial composition that reads clearly on a phone. In the upper third, write the exact title Wedding Dresses From on one line and SHEIN on the next line. Make SHEIN the largest and most prominent word, using bold, clean wordmark-like typography. Use SHEIN as text only and do not insert a separate logo graphic.

Below each model, place that model’s exact product code in a small, crisp, high-contrast label. Keep the codes in left-to-right reference order. The exact codes are:
${dresses.map((dress) => dress.code).join(" | ")}

The only visible text allowed is Wedding Dresses From, SHEIN, and the three exact product codes above. Do not invent claims, prices, discounts, extra wording, logos, stickers or a watermark. No extra models, extra dresses, distorted bodies, hidden dress details or cropped hems.`
  };
  const slides = dresses.map((dress, index) => ({
    folder: `IMAGE ${index + 1}`,
    products: [dress],
    prompt: `Use REFERENCE-1 as the exact product reference. Show one fictional adult woman wearing this exact wedding dress in a hyperrealistic, romantic and elegant wedding setting. Photograph the model full length so the entire dress is clearly visible.

Place the exact product code ${dress.code} in a clean, high-contrast label near the bottom edge, away from the dress. The code is the only text permitted on this image.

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
    master: `Create all ${entries.length} hyperrealistic wedding-dress images from the uploaded product references and prompts.

Make one vertical 9:16 image per folder. Follow each PROMPT.txt exactly and use only that folder’s reference images. Show the exact reference dress on a model in an elegant wedding setting, preserve its real colour and design, and keep the full dress visible. Put the exact product code in the lower margin of every individual image. Each cover must show all three reference dresses on three models, with the title Wedding Dresses From above a prominent SHEIN wordmark-style text, plus each exact product code below its corresponding model. Use SHEIN as text, not a separate logo image. Do not invent prices, discounts or product claims.

Save the images in this order and with these filenames:
${entries.map(({ path, output }) => `${path} → ${output}`).join("\n")}

Check that all ${entries.length} images are included and return one ZIP file as a clickable download link.`,
    all: entries.map(({ path, output, prompt }) => `${path} → ${output}\n\n${prompt}`).join("\n\n\n")
  };
}