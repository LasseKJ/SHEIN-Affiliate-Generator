export const DRESS_VIDEO_COUNTS = [1, 2, 4, 7, 8];
const DRESSES_PER_VIDEO = 3;

const MODEL_STYLE = `Create a hyperrealistic, high-end editorial fashion photograph in vertical 9:16, 1080 x 1920 pixels. Show one fictional adult woman wearing the exact dress from the supplied product reference.

ENVIRONMENT AND POSE:
Place the model in an elegant, believable setting such as a refined European hotel terrace or a quiet garden courtyard with tasteful stone architecture and soft greenery. Use warm natural golden-hour light, gentle shadows and a softly blurred background. The model stands in a natural, confident pose with realistic anatomy and body proportions. Photograph her full length, head to toe, with the entire dress clearly visible and unobstructed. Keep the dress as the visual focus.

DRESS FIDELITY:
Use the exact garment shown in the reference. Preserve its original colour, print, fabric, neckline, straps or sleeves, waist, length, silhouette, embellishments and construction. Let the fabric drape naturally on the model. Do not redesign, recolour, simplify, add details to or replace the dress. Do not let hair, arms, props or the pose hide important garment details.

PRODUCT CODE:
Display the exact product code provided in the image-specific instructions in a clean, high-contrast area near the lower edge of the image, away from the dress. Render every character exactly and keep it easy to read on a phone. Do not add any other text, price, logo or watermark.

Photorealistic skin, fabric and lighting. Natural hands and proportions. No cropped hem, no extra people, no mannequin, no second dress, no collage, no illustration, no CGI appearance, no excessive accessories or distracting props.`;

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
    prompt: `Create a hyperrealistic, eye-catching vertical 9:16 fashion campaign cover, 1080 x 1920 pixels, for an elegant SHEIN dress edit.

Use exactly the three uploaded dress product references. Show three distinct fictional adult women, each wearing the exact dress from one reference: REFERENCE-1 on the left, REFERENCE-2 in the centre and REFERENCE-3 on the right. Preserve every dress exactly, including colour, pattern, fabric, neckline, sleeves or straps, length and construction. Do not redesign or substitute any garment.

Set the scene on an elegant European hotel terrace or refined garden courtyard at golden hour, with tasteful stone architecture, softly blurred greenery and warm editorial lighting. Make the centre model slightly closer to the camera and angle the side models gently toward her. Keep all three models full length with every dress visible from neckline to hem. Use natural, confident poses and realistic anatomy. The result should look like a real luxury fashion campaign photographed on location, not a collage or a product catalogue.

Make the cover composition immediately eye-catching on a phone. Place a bold, elegant title in the upper third, clear of the models: first line exactly Elegant Dresses From; second line exactly SHEIN. Use refined high-contrast typography with excellent readability. Make SHEIN the largest and most prominent text, styled as bold, clean wordmark-like lettering. Use SHEIN as text only; do not add a separate logo graphic.

Below each model, place that model’s exact product code in a small but clearly readable high-contrast label, in left-to-right order:
${dresses.map((dress) => dress.code).join(" | ")}

The only visible text allowed is Elegant Dresses From, SHEIN, and the three exact product codes in the supplied order. Keep all text away from faces and garments. No other words, prices, separate logo graphics, stickers or watermark. No extra people, extra dresses, distracting props, distorted bodies or cropped hems.`
  };
  const slides = dresses.map((dress, index) => ({
    folder: `IMAGE ${index + 1}`,
    products: [dress],
    prompt: `Use REFERENCE-1 as the exact product reference. Show one fictional adult woman wearing that dress in a hyperrealistic, elegant fashion-editorial setting. Photograph her full length so the entire garment is visible, and preserve the dress design exactly.

Place this exact product code in a clean, high-contrast area near the lower edge of the image, away from the dress: ${dress.code}. This exact code is the only visible text allowed on this individual image.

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

Lav ét stående 9:16-billede pr. mappe. Brug kun referencebillederne i den pågældende mappe sammen med dens PROMPT.txt. Den samlede PROMPTS.txt gengiver de samme prompts. Match REFERENCE-numre og produktkoder inden for hver mappe. Vis hver kjole på én voksen model i fuld figur i et elegant, hyperrealistisk miljø, og bevar produktets præcise design. Forsiden skal vise tre modeller i de tre referencekjoler i samme stilfulde miljø. Brug varmt redaktionelt lys, naturlige proportioner og en stærk, letlæselig titel med teksten Elegant Dresses From over SHEIN. Gør SHEIN til det største og mest fremtrædende led i titlen med tydelig wordmark-lignende typografi, men brug ordet som tekst frem for en separat logografik. Placér de tre præcise produktkoder under de tilsvarende modeller i referenceorden. Hvert enkelt produktbillede skal også vise den præcise produktkode tydeligt i den nederste billedmargin; produktkoden er den eneste tekst på det billede.

Gem billederne i den rækkefølge og med de filnavne, der står her:
${entries.map(({ path, output }) => `${path} → ${output}`).join("\n")}

Kontrollér at alle ${entries.length} billeder er med, og returnér dem i én ZIP-fil som et klikbart downloadlink.`,
    all: entries.map(({ path, output, prompt }) => `${path} → ${output}\n\n${prompt}`).join("\n\n\n")
  };
}
