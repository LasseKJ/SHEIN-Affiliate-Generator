const NEW_USER_SLIDE_API_PATH = "/api/new-user-slide";
const FALLBACK_NEW_USER_SLIDE_URL = "https://res.cloudinary.com/ayx6c1hi/image/upload/v1796567109/exec-12a55e36-a756-47be-bcb9-fa92b24d77f3.png";
const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif"
};

function httpsUrl(value, label) {
  const url = String(value || "").trim();
  try {
    if (new URL(url).protocol === "https:") return url;
  } catch {}
  throw new Error(`${label} must be a valid HTTPS URL.`);
}

export async function getNewUserSlideTemplateUrl(templateUrl, fetchMetadata = fetch) {
  if (String(templateUrl || "").trim()) {
    return httpsUrl(templateUrl, "The T002 NewUserSlide template URL");
  }

  // Node-based callers (for example, export tooling) can use the sheet's supplied URL.
  // In the browser, always resolve the active T002 row from Google Sheets.
  if (typeof window === "undefined") return FALLBACK_NEW_USER_SLIDE_URL;

  const response = await fetchMetadata(NEW_USER_SLIDE_API_PATH, {
    cache: "no-store",
    signal: AbortSignal.timeout(30000)
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || "Could not load the T002 NewUserSlide template from Google Sheets.");
  }
  return httpsUrl(data?.newUserSlideTemplate?.imageUrl, "The T002 NewUserSlide template URL");
}

export async function addNewUserSlidesToZip(
  zip,
  slides,
  { templateUrl, onProgress = () => {}, fetchImage = fetch } = {}
) {
  if (!slides.length) return;

  const imageUrl = await getNewUserSlideTemplateUrl(templateUrl);
  onProgress("Downloading T002 NewUserSlide…");
  const response = await fetchImage(imageUrl, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error("Could not download the T002 NewUserSlide image.");

  const contentType = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  const extension = IMAGE_EXTENSIONS[contentType];
  if (!extension) throw new Error(`Unsupported T002 NewUserSlide format: ${contentType || "unknown"}.`);

  // Store the downloaded image bytes directly. Do not resize, convert, or regenerate the slide.
  const bytes = await response.arrayBuffer();
  for (const slide of slides) {
    const path = slide.path.replace(/\.png$/i, `.${extension}`);
    zip.file(path, bytes);
  }
}
