export const DRESS_VIDEO_COUNTS = [1, 2, 4, 7, 8];
const DRESSES_PER_VIDEO = 3;

export const DRESS_MASTER_GUIDANCE = `DRESS IMAGE STYLE:
Make every image a natural, photorealistic 9:16 photograph. Preserve each supplied ordinary fashion dress exactly, including its actual colour, pattern, fabric, neckline, sleeves or straps, silhouette, length, seams, embellishments and construction. Never redesign, recolour or embellish a dress.

COVER:
The COVER uses all three exact dress references as garments only. Lay the full dresses flat on softly rumpled warm ivory bedding, photographed directly from above in gentle window sunlight. Arrange them around a large clear central space for the title, keeping all three complete dresses and hems inside the frame. Do not include any person, body part, model, mannequin, dress form or hanger. Center the exact title on three lines: Dresses / From / Shein. Add one slim, elegant dark-charcoal arrow pointing right just beneath the title. The title is the only text on the cover; do not show product codes there. These are ordinary fashion dresses, not wedding dresses; do not add bridal styling, veils, bouquets or wedding decor.

INDIVIDUAL DRESS IMAGES:
Each IMAGE uses its single exact reference dress on one adult woman of normal weight and average build, not plus-size, taking a casual full-length mirror selfie in a simple indoor bedroom or dressing area. The phone covers most of her face. Make it feel like a candid phone photo with soft natural window light, slight natural grain and relaxed, imperfect framing, not a polished fashion campaign. Keep the whole dress and hem visible. Put that image's exact product code in moderately large, bold black monospaced text with no background, badge, outline or shadow, on clear wall space at the right side around mid-height. Make it readable on a phone. The code is the only text on an individual image. Do not let it cover the woman or dress.`;

const MODEL_STYLE = `Create a natural, photorealistic vertical 9:16 smartphone photograph, 1080 x 1920 pixels. Show one adult woman of normal weight and average build, not plus-size, wearing the exact ordinary fashion dress from the supplied product reference. Make it feel like a real casual phone photo, not an AI fashion campaign.

ENVIRONMENT AND POSE:
Place her in a simple, ordinary bedroom or dressing area with a full-length mirror, warm neutral walls, a wood floor, soft window light and a plain curtain. A small bench may appear at the edge of the frame. Do not use bridal, wedding or ceremony decor. Keep the room believable and uncluttered. Use a relaxed, slightly imperfect stance and natural smartphone framing. The smartphone must be held naturally in front of the mirror and cover most of her face. Keep her full figure, the entire dress and hem visible in the mirror. Give her realistic, natural body proportions; do not make her overweight, plus-size or unusually thin.

DRESS FIDELITY:
Use the exact garment shown in the reference. Preserve its original colour, print, fabric, neckline, straps or sleeves, waist, length, silhouette, embellishments and construction. Let the fabric drape naturally on her. Do not redesign, recolour, simplify, add details to or replace the dress. Do not let hair, arms, the phone or the pose hide important garment details.

PRODUCT CODE:
Display the exact product code provided in the image-specific instructions as moderately large, bold black monospaced text on clear wall space to the right of the woman, around the vertical middle of the image. Keep every character exact and readable on a phone. Use no background, badge, box, outline or shadow. Do not place the code over the woman or dress. It is the only text permitted on an individual image.

Use realistic skin, fabric and lighting, natural hands and body proportions, soft shadows and slight phone-camera grain. Avoid glamour retouching, studio lighting, perfect campaign poses, plastic-looking skin, distorted reflections, extra people, extra dresses, mannequins, cropped hems, text, logos and watermarks. Do not style this as a wedding or bridal photograph.`;

// Both spellings have been supplied for the blue dress; preserve the actual code.
const EXCLUSIVE_DRESS_CODES = new Set(["775P84R", "775P86R"]);
function canShareVideo(dress, selected) {
  const code = String(dress.code).trim().toUpperCase();
  return !selected.some((other) => {
    const otherCode = String(other.code).trim().toUpperCase();
    return (code === "EEVATZ9" && EXCLUSIVE_DRESS_CODES.has(otherCode)) ||
      (otherCode === "EEVATZ9" && EXCLUSIVE_DRESS_CODES.has(code));
  });
}

function createDressVideo(dresses, videoNumber) {
  const cover = {
    folder: "COVER",
    products: dresses,
    prompt: `Create a natural, photorealistic vertical 9:16 cover, 1080 x 1920 pixels, photographed directly from above as a flat lay for an ordinary SHEIN fashion-dress edit.

Use exactly the three uploaded product references, but render only the dresses as garments. Do not include the people or backgrounds from the product photos. Preserve each dress exactly, including its actual colour, pattern, fabric, cut, neckline, sleeves or straps, length and construction. Do not redesign, recolour or substitute any garment.

Lay the three full dresses naturally on softly rumpled warm ivory bedding, with gentle window sunlight, soft shadows and realistic folds. Arrange them diagonally around the edges of a large clear central space for the title. Scale them as needed so each complete dress, including its hem, fits inside the image without cropping. Keep the dresses away from the title.

In the center, render exactly this title with these three line breaks, in large, elegant dark-charcoal serif typography:
Dresses
From
Shein

Place one slim, graceful, slightly curved dark-charcoal arrow pointing to the right directly beneath the title. Make it clearly visible but understated. The title is the only text on the cover; do not add product codes. Use Shein as text only, not a separate logo graphic.

Warm, authentic flat-lay fashion photography. These are ordinary fashion dresses, not wedding dresses. No people, faces, body parts, mannequins, dress forms, hangers, bridal accessories, wedding decor, extra accessories, prices, claims, other text, logo graphic or watermark.`
  };
  const slides = dresses.map((dress, index) => ({
    folder: `IMAGE ${index + 1}`,
    products: [dress],
    prompt: `Use REFERENCE-1 as the exact product reference. Show one adult woman of normal weight and average build, not plus-size, wearing this exact ordinary fashion dress and taking a casual full-length mirror selfie in a simple indoor bedroom or dressing area. The smartphone should cover most of her face. Keep the entire dress and hem visible. Preserve the dress design exactly; do not reinterpret it as a wedding or bridal dress.

Place this exact product code as moderately large, bold black monospaced text with no background, badge, outline or shadow on clear wall space at the right side around mid-height: ${dress.code}. Do not cover the woman or dress. The code is the only text permitted on this image.

${MODEL_STYLE}`
  }));

  return { videoNumber, images: [cover, ...slides] };
}

export function generateDressVideos(products, videoCount) {
  if (products.length < DRESSES_PER_VIDEO) {
    throw new Error("Der skal være mindst tre aktive kjoler med forskellige koder og gyldige billedlinks i Google Sheets.");
  }

  const pool = [...products];
  for (let index = pool.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[other]] = [pool[other], pool[index]];
  }

  return Array.from({ length: videoCount }, (_, videoIndex) => {
    let dresses = [];
    const start = (videoIndex * DRESSES_PER_VIDEO) % pool.length;
    // Try another starting product if the first group cannot be completed.
    for (let attempt = 0; attempt < pool.length; attempt++) {
      dresses = [];
      for (let offset = 0; offset < pool.length && dresses.length < DRESSES_PER_VIDEO; offset++) {
        const candidate = pool[(start + attempt + offset) % pool.length];
        if (canShareVideo(candidate, dresses)) dresses.push(candidate);
      }
      if (dresses.length === DRESSES_PER_VIDEO) break;
    }
    if (dresses.length < DRESSES_PER_VIDEO) {
      throw new Error("Der er ikke nok kompatible kjoler til en video med tre produkter. 775P84R/775P86R og EEVATZ9 må ikke være i samme video. Tilføj flere aktive kjoler.");
    }
    return createDressVideo(dresses, videoIndex + 1);
  });
}

export function createDressPromptFiles(videos) {
  const entries = videos.flatMap(({ videoNumber, images }) => images.map(({ folder, prompt }, index) => ({
    path: `VIDEO ${videoNumber}/${folder}`,
    output: `v${videoNumber}/v${videoNumber}-${index + 1}.png`,
    prompt
  })));

  return {
    master: `Brug den uploadede ZIP med produktbilleder og de tilhørende prompts til at lave alle ${entries.length} færdige billeder.

Lav ét stående 9:16-billede pr. mappe. Brug kun referencebillederne i den pågældende mappe sammen med dens PROMPT.txt. Den samlede PROMPTS.txt gengiver de samme prompts. Match REFERENCE-numre og produktkoder inden for hver mappe. Bevar hver almindelig kjoles præcise design og følg DRESS IMAGE STYLE nedenfor. Forsiden er et top-down fladlay uden personer med de tre referencekjoler rundt om teksten Dresses / From / Shein og en diskret pil mod højre. Enkeltbillederne viser en normalvægtig voksen model i en naturlig spejlselfie i et almindeligt rum, med telefonen foran ansigtet. Koden står som moderat stor, sort monospatieret tekst uden baggrund midt på højre side. Brug ikke brude-, bryllups- eller ceremonistil.

${DRESS_MASTER_GUIDANCE}

Gem billederne i den rækkefølge og med de filnavne, der står her:
${entries.map(({ path, output }) => `${path} → ${output}`).join("\n")}

Kontrollér at alle ${entries.length} billeder er med, og returnér dem i én ZIP-fil som et klikbart downloadlink.`,
    all: entries.map(({ path, output, prompt }) => `${path} → ${output}\n\n${prompt}`).join("\n\n\n")
  };
}
