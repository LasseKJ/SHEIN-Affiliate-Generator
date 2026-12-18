import { google } from "googleapis";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID || "1d-44O5Wp0CfwRyqiptiLIp_EuaQaFtjFq9CPVRkW4Ts";

const SERVICE_ACCOUNT_JSON =
  process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

let cachedSquishyProducts = null;
let cachedSquishy2Products = null;

async function getAllSquishyProducts(sheetName = null) {
  const cachedProducts =
    sheetName === "GamleSquishy"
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

  const selectedSheet = sheetName
    ? spreadsheet.data.sheets?.find(
        (sheet) => sheet.properties?.title === sheetName
      )
    : spreadsheet.data.sheets?.[0];

  if (!selectedSheet) {
    throw new Error(
      sheetName
        ? `Google Sheet indeholder ikke fanen "${sheetName}".`
        : "Google Sheet indeholder ingen faner."
    );
  }

  const sheetTitle =
    selectedSheet.properties?.title;

  if (!sheetTitle) {
    throw new Error(
      sheetName
        ? `Kunne ikke finde navnet på fanen "${sheetName}".`
        : "Kunne ikke finde navnet på den første fane."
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

          const squishy =
            product["Category"]
              ?.trim()
              .toLowerCase() ===
            "squishy";

          return (
            active &&
            squishy
          );
        }
      );

  if (sheetName === "GamleSquishy") {
    cachedSquishy2Products = products;
    return cachedSquishy2Products;
  }

  cachedSquishyProducts = products;
  return cachedSquishyProducts;
}

function selectSquishyProducts(allProducts, count) {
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

  if (products.length < count) {
    throw new Error(
      `Der er kun ${products.length} forskellige aktive Squishy produkter. Der skal bruges ${count} pr. post.`
    );
  }

  const shuffledProducts =
    [...products].sort(() => Math.random() - 0.5);

  return shuffledProducts.slice(0, count);
}

export async function getProducts(count = 9) {
  return selectSquishyProducts(await getAllSquishyProducts(), count);
}

export async function getSquishy2Products(count = 9) {
  return selectSquishyProducts(
    await getAllSquishyProducts("GamleSquishy"),
    count
  );
}
