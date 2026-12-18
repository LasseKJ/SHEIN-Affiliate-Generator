import { google } from "googleapis";

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID || "1d-44O5Wp0CfwRyqiptiLIp_EuaQaFtjFq9CPVRkW4Ts";

const SERVICE_ACCOUNT_JSON =
  process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

let cachedSquishyProducts = null;

async function getAllSquishyProducts(category = "squishy") {
  const normalizedCategory = String(category || "squishy").trim().toLowerCase();
  const isSquishy2 = normalizedCategory === "gamlesquishy";
  const cachedProducts = isSquishy2 ? null : cachedSquishyProducts;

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

  if (isSquishy2) return products;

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

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Match IDs to distinct codes. Reassign a previous choice if a duplicate
// row offers another code, so sheet order cannot hide a valid group.
function pickNine(rows) {
  const byId = new Map();
  for (const row of shuffle(rows)) {
    const id = String(row["Product ID"]).trim().toLowerCase();
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(row);
  }
  const chosen = new Map();
  function assign(id, visited) {
    for (const row of byId.get(id)) {
      const code = String(row["Product Code"]).trim().toLowerCase();
      if (visited.has(code)) continue;
      visited.add(code);
      const previous = chosen.get(code);
      if (!previous || assign(previous.id, visited)) {
        chosen.set(code, { id, row });
        return true;
      }
    }
    return false;
  }
  for (const id of byId.keys()) {
    if (assign(id, new Set()) && chosen.size === 9) {
      return shuffle([...chosen.values()].map(item => item.row));
    }
  }
  return null;
}

export async function getSquishy2Selections(videoCount) {
  const rows = await getAllSquishyProducts("GamleSquishy");
  const themes = new Map();
  for (const row of rows) {
    if (!String(row["Product ID"] || "").trim() ||
        !String(row["Product Code"] || "").trim()) continue;
    for (const field of ["SubCat1", "SubCat2", "SubCat3"]) {
      const subcat = String(row[field] || "").trim().replace(/\s+/g, " ");
      if (!subcat) continue;
      const key = subcat.toLowerCase();
      if (!themes.has(key)) themes.set(key, { subcat, rows: new Set() });
      themes.get(key).rows.add(row);
    }
  }

  const eligible = [...themes.values()].filter(theme => pickNine(theme.rows));
  if (!eligible.length) {
    throw new Error("Ingen subcat i GamleSquishy har 9 aktive produkter med forskellige produkt-ID’er og produktkoder.");
  }

  const selections = [];
  while (selections.length < videoCount) {
    for (const theme of shuffle(eligible)) {
      selections.push({ subcat: theme.subcat, videoProducts: pickNine(theme.rows) });
      if (selections.length === videoCount) break;
    }
  }
  return selections;
}
