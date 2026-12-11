import JSZip from "jszip";
import { createOrderedVsWornPromptFiles } from "./orderedVsWornPrompts.js";
import { addNewUserSlidesToZip } from "./newUserSlide.js";

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif"
};

export async function createOrderedVsWornZip(posts, onProgress = () => {}, fetchImage = fetch) {
  const zip = new JSZip();
  const { master, all, newUserSlideFiles } = createOrderedVsWornPromptFiles(posts);
  zip.file("MASTER PROMPT.txt", master);
  zip.file("PROMPTS.txt", all);
  zip.file("READ ME.txt", "Upload this ZIP to Codex Goal or your creative assistant and start with MASTER PROMPT.txt. Each POST folder contains three distinct product records. Each post produces seven generated images, one COVER and three matching ORDERED and REAL pairs, followed by the unchanged T002 NewUserSlide in the output folder. Each ORDERED folder contains the original SHEIN photo and TEMPLATE 1 from the T001 row. Each REAL folder contains its product photo reference, and its prompt asks for the exact product code beside the model. Build ORDERED pages by compositing the original photo and banner unchanged.");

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

  for (const post of posts) {
    const postFolder = zip.folder("POST " + post.postNumber);
    postFolder.file("PRODUCTS.json", JSON.stringify(post.products, null, 2));
    for (const image of post.images) {
      const imageFolder = postFolder.folder(image.folder);
      onProgress("Preparing post " + post.postNumber + " of " + posts.length + ", " + image.folder + "...");
      const productsForImage = Array.isArray(image.products) ? image.products : [image.product];
      const manifests = [];
      for (let index = 0; index < productsForImage.length; index += 1) {
        const product = productsForImage[index];
        const imageUrl = String(product.imageUrl || "").trim();
        const reference = await getImageFile(imageUrl, "product image for " + product.code);
        const referenceFile = "REFERENCE " + (index + 1) + "." + reference.extension;
        imageFolder.file(referenceFile, reference.bytes);
        manifests.push({ ...product, referenceFile });
      }
      if (image.templateUrl) {
        const template = await getImageFile(String(image.templateUrl).trim(), "T001 banner template");
        const templateFile = "TEMPLATE 1." + template.extension;
        imageFolder.file(templateFile, template.bytes);
        manifests[0].templateFile = templateFile;
      }
      imageFolder.file("PRODUCTS.json", JSON.stringify(manifests, null, 2));
      imageFolder.file("PROMPT.txt", image.prompt);
    }
  }

  await addNewUserSlidesToZip(zip, newUserSlideFiles, { onProgress, fetchImage });

  onProgress("Creating ZIP file...");
  return zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
}
