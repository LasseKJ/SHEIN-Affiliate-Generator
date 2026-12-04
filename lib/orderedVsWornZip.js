import JSZip from "jszip";
import { createOrderedVsWornPromptFiles } from "./orderedVsWornPrompts.js";

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif"
};

export async function createOrderedVsWornZip(videos, onProgress = () => {}, fetchImage = fetch) {
  const zip = new JSZip();
  const { master, all } = createOrderedVsWornPromptFiles(videos);
  zip.file("MASTER PROMPT.txt", master);
  zip.file("PROMPTS.txt", all);
  zip.file("READ ME.txt", "Upload this ZIP to Codex Goal or your creative assistant and start with MASTER PROMPT.txt. Each image folder contains the original product photo, PRODUCTS.json, and its own PROMPT.txt. The ORDERED folder also contains TEMPLATE 1, the banner image from the T001 row. Build the shopping page by compositing the original photo and banner unchanged, then render the interface and invented product details around them.");

  const downloaded = new Map();
  async function getImageFile(imageUrl, label) {
    if (!imageUrl) throw new Error(label + " image URL is missing.");
    if (!downloaded.has(imageUrl)) {
      const response = await fetchImage(imageUrl, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error("Could not download " + label + ".");
      const blob = await response.blob();
      const extension = IMAGE_EXTENSIONS[blob.type.split(";")[0].toLowerCase()];
      if (!extension) throw new Error("Unsupported image format for " + label + ": " + (blob.type || "unknown"));
      downloaded.set(imageUrl, { bytes: await blob.arrayBuffer(), extension });
    }
    return downloaded.get(imageUrl);
  }

  for (const video of videos) {
    const videoFolder = zip.folder("VIDEO " + video.videoNumber);
    videoFolder.file("PRODUCTS.json", JSON.stringify(video.product, null, 2));
    for (const image of video.images) {
      const imageFolder = videoFolder.folder(image.folder);
      onProgress("Preparing video " + video.videoNumber + " of " + videos.length + ", " + image.folder + "...");
      const product = image.products[0];
      const imageUrl = String(product.imageUrl || "").trim();
      const reference = await getImageFile(imageUrl, "product image for " + product.code);
      const referenceFile = "REFERENCE 1." + reference.extension;
      imageFolder.file(referenceFile, reference.bytes);

      const manifest = { ...product, referenceFile };
      if (image.templateUrl) {
        const template = await getImageFile(String(image.templateUrl).trim(), "T001 banner template");
        const templateFile = "TEMPLATE 1." + template.extension;
        imageFolder.file(templateFile, template.bytes);
        manifest.templateFile = templateFile;
      }
      imageFolder.file("PRODUCTS.json", JSON.stringify([manifest], null, 2));
      imageFolder.file("PROMPT.txt", image.prompt);
    }
  }

  onProgress("Creating ZIP file...");
  return zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
}
