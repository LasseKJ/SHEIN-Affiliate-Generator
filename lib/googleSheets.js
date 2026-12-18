import { google } from "googleapis";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID || "1d-44O5Wp0CfwRyqiptiLIp_EuaQaFtjFq9CPVRkW4Ts";

const SERVICE_ACCOUNT_JSON =
  process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

let cachedSquishyProducts = null;
let cachedSquishy2Products = null;

async function getAllSquishyProducts(category = "squishy") {
  const normalizedCategory = String(category || "squishy").trim().toLowerCase();
  const isSquishy2 = normalizedCategory === "gamlesquishy";
  const cachedProducts = isSquishy2
    ? cachedSquishy2Products
    : cachedSquishyProducts;

  if (cachedProducts) {
    return cachedProducts;
  }

  if (!SPREADSHEET_ID) {
    throw new Error(
      "GOOGLE_SPREADSHEET_ID mangler i Environment Variables."
    );
  }

  if (!SERVICE_ACCOUNT_JSON) {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_JSON mangler i Environment Variables."
    );
  }

  let credentials;

  try {
    credentials =
      JSON.parse(
        SERVICE_ACCOUNT_JSON
      );
  } catch {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_JSON er ikke gyldig JSON."
    );
  }

  const auth =
    new google.auth.GoogleAuth({
      credentials,

      scopes: [
        "https://www.googleapis.com/auth/spreadsheets.readonly"
      ]
    });

  const sheets =
    google.sheets({
      version: "v4",
      auth
    });

  const spreadsheet =
    await sheets.spreadsheets.get({
      spreadsheetId:
        SPREADSHEET_ID
    });

  const firstSheet =
    spreadsheet.data.sheets?.[0];

  if (!firstSheet) {
    throw new Error(
      "Google Sheet indeholder ingen faner."
    );
  }

  const sheetTitle =
    firstSheet.properties?.title;

  if (!sheetTitle) {
    throw new Error(
      "Kunne ikke finde navnet på den første fane."
    );
  }

  const response =
    await sheets.spreadsheets.values.get({
      spreadsheetId:
        SPREADSHEET_ID,

      range:
        `'${sheetTitle}'!A:L`
    });

  const rows =
    response.data.values || [];

  if (rows.length < 2) {
    throw new Error(
      "Google Sheet indeholder ingen produkter."
    );
  }

  const headers =
    rows[0];

  const products =
    rows
      .slice(1)
      .map(
        (row) => {
          const product = {};

          headers.forEach(
            (
              header,
              index
            ) => {
              product[header] =
                row[index] || "";
            }
          );

          return product;
        }
      )
      .filter(
        (product) => {

          const active =
            product["Active"]
              ?.trim()
              .toUpperCase() ===
            "YES";

          const matchesCategory =
            String(product["Category"] || "")
              .trim()
              .toLowerCase() ===
            normalizedCategory;

          return (
            active &&
            matchesCategory
          );
        }
      );

  if (isSquishy2) {
    cachedSquishy2Products = products;
    return cachedSquishy2Products;
  }

  cachedSquishyProducts = products;
  return cachedSquishyProducts;
}

function selectSquishyProducts(allProducts, count, categoryLabel = "Squishy") {
  const seenCodes = new Set();
  const seenIds = new Set();
  const products = allProducts.filter((product) => {
    const code = String(product["Product Code"] || "").trim().toLowerCase();
    const id = String(product["Product ID"] || "").trim().toLowerCase();
    if ((!code && !id) || (code && seenCodes.has(code)) || (id && seenIds.has(id))) {
      return false;
    }
    if (code) seenCodes.add(code);
    if (id) seenIds.add(id);
    return true;
  });

  if (
    products.length <
    count
  ) {
    throw new Error(
      `Der er kun ${products.length} forskellige aktive ${categoryLabel} produkter. Der skal bruges ${count} pr. post.`
    );
  }

  const shuffledProducts =
    [...products].sort(
      () =>
        Math.random() -
        0.5
    );

  return shuffledProducts.slice(
    0,
    count
  );
}

export async function getProducts(count = 9) {
  return selectSquishyProducts(
    await getAllSquishyProducts(),
    count,
    "Squishy"
  );
}

export async function getSquishy2Products(count = 9) {
  return selectSquishyProducts(
    await getAllSquishyProducts("GamleSquishy"),
    count,
    "GamleSquishy"
  );
}
