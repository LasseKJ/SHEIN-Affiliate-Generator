import { google } from "googleapis";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID || "1d-44O5Wp0CfwRyqiptiLIp_EuaQaFtjFq9CPVRkW4Ts";
const SERVICE_ACCOUNT_JSON = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

export const CLOTHING_CATEGORIES = [
  "AutumnTop",
  "AutumnBottom",
  "AutumnShoe",
  "AutumnAccessories",
  "WinterTop",
  "WinterJacket",
  "WinterSweater",
  "WinterBottom",
  "WinterShoe",
  "WinterAccessories",
  "Dresses",
  "LongDresses",
  "ShortDresses",
  "PartyDress",
  "Wedding",
  "Sweaters",
  "Jacket",
  "PhoneCase",
  "BooBasket",
  "BooBasketBasket",
  "StockingStuffer",
  "Essentials-Makeup",
  "Essentials-Cases",
  "Essentials-MakeupStorage",
  "Essentials-Hair",
  "Essentials-HomeDecor",
  "Essentials-VanityExtras",
  "Essentials-Kitchen",
  "Essentials-Bath",
  "Essentials-GiftBoxes"
];

const CACHE_TTL_MS = 30 * 1000;
let cachedProducts = null;
let cacheExpiresAt = 0;
let productsPromise = null;

function shuffle(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

async function fetchAllClothingProducts() {
  if (!SPREADSHEET_ID) throw new Error("GOOGLE_SPREADSHEET_ID mangler i Environment Variables.");
  if (!SERVICE_ACCOUNT_JSON) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON mangler i Environment Variables.");

  let credentials;
  try {
    credentials = JSON.parse(SERVICE_ACCOUNT_JSON);
  } catch {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON er ikke gyldig JSON.");
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"]
  });

  const sheets = google.sheets({ version: "v4", auth });

  // Read metadata and values once per cache refresh, not once per selected product.
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
  const firstSheet = spreadsheet.data.sheets?.[0];
  if (!firstSheet) throw new Error("Google Sheet indeholder ingen faner.");

  const sheetTitle = firstSheet.properties?.title;
  if (!sheetTitle) throw new Error("Kunne ikke finde navnet på den første fane.");

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `'${sheetTitle}'!A:L`
  });

  const rows = response.data.values || [];
  if (rows.length < 2) throw new Error("Google Sheet indeholder ingen produkter.");

  const headers = rows[0];

  return rows.slice(1).map((row) => {
    const product = {};
    headers.forEach((header, index) => {
      product[String(header || "").trim()] = row[index] || "";
    });
    return product;
  }).filter((product) => {
    const category = String(product["Category"] || "").replace(/<br\s*\/?>/gi, "").trim();
    const active = String(product["Active"] || "").trim().toUpperCase() === "YES";
    const isEssentials = category.toLowerCase().startsWith("essentials-");
    return active || isEssentials;
  }).map((product) => ({
    id: product["Product ID"] || "",
    name: product["Product Name"] || "",
    category: String(product["Category"] || "").replace(/<br\s*\/?>/gi, "").trim(),
    code: product["Product Code"] || "",
    imageUrl: product["Product Image URL"] || "",
    price: product["Price"] || "",
    currency: product["Currency"] || "",
    active: product["Active"] || ""
  }));
}

async function getAllClothingProducts() {
  const now = Date.now();

  if (cachedProducts && now < cacheExpiresAt) {
    return cachedProducts;
  }

  // If several product selections happen at the same time, they all share
  // the same Sheet request instead of each consuming Google API quota.
  if (!productsPromise) {
    productsPromise = fetchAllClothingProducts()
      .then((products) => {
        cachedProducts = products;
        cacheExpiresAt = Date.now() + CACHE_TTL_MS;
        return products;
      })
      .finally(() => {
        productsPromise = null;
      });
  }

  return productsPromise;
}

export async function getStockingStufferProducts() {
  const products = await getAllClothingProducts();
  return products.filter(product => product.category === "StockingStuffer" && String(product.active).trim().toUpperCase() === "YES");
}

export const CHRISTMAS_WISHLIST_CATEGORIES = [
  "PhoneCase",
  "AutumnTop",
  "AutumnBottom",
  "AutumnShoe",
  "AutumnAccessories",
  "Essentials-Cases",
  "Essentials-Makeup",
  "Essentials-MakeupStorage",
  "Essentials-Hair",
  "Essentials-HomeDecor",
  "Essentials-VanityExtras",
  "Essentials-Bath",
  "Essentials-Kitchen",
  "Sweaters",
  "Jacket",
  "StockingStuffer"
];

export async function getChristmasWishListProducts() {
  const allowedCategories = new Set(CHRISTMAS_WISHLIST_CATEGORIES.map(category => category.toLowerCase()));
  const products = await getAllClothingProducts();
  return products.filter(product => {
    const category = String(product.category || "").trim().toLowerCase();
    const active = String(product.active || "").trim().toUpperCase() === "YES";
    const code = String(product.code || "").trim();
    const name = String(product.name || "").trim();
    let imageUrl;
    try { imageUrl = new URL(String(product.imageUrl || "").trim()); }
    catch { return false; }
    return allowedCategories.has(category) && active && Boolean(code && name) && imageUrl.protocol === "https:";
  }).map(product => ({
    ...product,
    name: String(product.name).trim(),
    code: String(product.code).trim(),
    imageUrl: String(product.imageUrl).trim()
  }));
}

export async function getDressProducts(selectedCategory = null) {
  const dressCategories = selectedCategory
    ? new Set([String(selectedCategory).trim().toLowerCase()])
    : new Set(["dresses", "longdresses", "shortdresses"]);
  const dresses = new Map();

  for (const product of await getAllClothingProducts()) {
    if (!dressCategories.has(product.category.toLowerCase())) continue;

    const code = String(product.code).trim();
    const imageUrl = String(product.imageUrl).trim();
    if (!code || !URL.canParse(imageUrl) || new URL(imageUrl).protocol !== "https:") continue;
    if (!dresses.has(code)) dresses.set(code, { code, imageUrl });
  }

  return [...dresses.values()];
}

export async function getOrderedVsWornTemplate() {
  const products = await getAllClothingProducts();
  const template = products.find((product) =>
    String(product.category || "").trim().toLowerCase() === "template" &&
    String(product.active || "").trim().toUpperCase() === "YES" &&
    String(product.id || "").trim() === "T001"
  );
  if (!template) throw new Error("The active T001 template row was not found in Google Sheets.");
  const imageUrl = String(template.imageUrl || "").trim();
  try {
    if (new URL(imageUrl).protocol !== "https:") throw new Error();
  } catch {
    throw new Error("The T001 template row needs a valid HTTPS image URL.");
  }
  return { ...template, imageUrl };
}

export async function getNewUserSlideTemplate() {
  const products = await getAllClothingProducts();
  const template = products.find((product) =>
    String(product.category || "").trim().toLowerCase() === "template" &&
    String(product.active || "").trim().toUpperCase() === "YES" &&
    String(product.id || "").trim() === "T002"
  );
  if (!template) throw new Error("The active T002 NewUserSlide template row was not found in Google Sheets.");

  const imageUrl = String(template.imageUrl || "").trim();
  try {
    if (new URL(imageUrl).protocol !== "https:") throw new Error();
  } catch {
    throw new Error("The T002 NewUserSlide template row needs a valid HTTPS image URL.");
  }
  return { ...template, imageUrl };
}

export async function getOrderedVsWornProducts(postCount) {
  const allowedCategories = new Set([
    "autumntop",
    "autumnbottom",
    "wintertop",
    "winterjacket",
    "wintersweater",
    "winterbottom",
    "dresses",
    "longdresses",
    "shortdresses",
    "sweaters",
    "jacket"
  ]);
  const products = await getAllClothingProducts();
  const unique = new Map();
  for (const product of products) {
    const category = String(product.category || "").trim().toLowerCase();
    const active = String(product.active || "").trim().toUpperCase() === "YES";
    const code = String(product.code || "").trim();
    const name = String(product.name || "").trim();
    const imageUrl = String(product.imageUrl || "").trim();
    let validImage = false;
    try {
      validImage = new URL(imageUrl).protocol === "https:";
    } catch {}
    if (!active || !allowedCategories.has(category) || !code || !name || !validImage || unique.has(code.toLowerCase())) continue;
    unique.set(code.toLowerCase(), { ...product, name, category: String(product.category).trim(), code, imageUrl });
  }
  const selected = shuffle([...unique.values()]);
  if (selected.length < 3) {
    throw new Error("At least 3 active clothing products with valid images are required, but only " + selected.length + " are available.");
  }
  const productsForPosts = [];
  for (let postIndex = 0; postIndex < postCount; postIndex += 1) {
    const start = postIndex * 3;
    for (let itemIndex = 0; itemIndex < 3; itemIndex += 1) {
      productsForPosts.push(selected[(start + itemIndex) % selected.length]);
    }
  }
  return productsForPosts;
}

export async function getBooBasketProducts() {
  const products = await getAllClothingProducts();
  return products.filter((product) =>
    ["BooBasket", "BooBasketBasket"].includes(product.category) &&
    String(product.active).trim().toUpperCase() === "YES"
  );
}

export async function getClothingProduct(selectedCategory) {
  if (!selectedCategory) throw new Error("Der blev ikke valgt en clothing kategori.");

  const normalizedSelectedCategory = String(selectedCategory).trim().toLowerCase();
  const allowedCategory = CLOTHING_CATEGORIES.find(
    (category) => category.toLowerCase() === normalizedSelectedCategory
  );

  if (!allowedCategory) throw new Error(`Ugyldig clothing kategori: ${selectedCategory}`);

  const products = await getAllClothingProducts();
  const matchingProducts = products.filter(
    (product) => String(product.category || "").trim().toLowerCase() === allowedCategory.toLowerCase()
  );

  if (matchingProducts.length === 0) {
    throw new Error(`Der blev ikke fundet aktive produkter i kategorien ${allowedCategory}.`);
  }

  return shuffle(matchingProducts)[0];
}
