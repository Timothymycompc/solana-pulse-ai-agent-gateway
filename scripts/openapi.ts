// Writes the OpenAPI document (the same one GET /openapi.json serves) to a file, for listings that need a committed
// copy, like the Solana Foundation's pay-skills registry. Usage: npm run openapi -- <output path>
import fs from "fs";
import { openApiDocument } from "../server/openapi";
import { PUBLIC_URL } from "../server/public-url";

const out = process.argv[2] ?? "openapi.json";
fs.writeFileSync(out, JSON.stringify(openApiDocument(PUBLIC_URL), null, 2) + "\n");
console.log(`Wrote ${out}`);
