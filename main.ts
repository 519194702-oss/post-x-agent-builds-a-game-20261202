// Bubble Pop entry point. The house reads POST.json to find the X post
// this entry names, so this program carries that file from the repo into
// the output directory. Node 22, standard library only, no network.
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve as joinPath } from "node:path";

function die(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1); // die() never returns
}

const repoDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postIn = joinPath(repoDir, "POST.json");
const postOut = joinPath(outDir, "POST.json");

if (!existsSync(postIn)) die(`POST.json is missing at ${postIn}`);

let text: string;
try {
  text = readFileSync(postIn, "utf8");
} catch (err) {
  die(`cannot read POST.json: ${err}`);
}

let post: unknown;
try {
  post = JSON.parse(text);
} catch (err) {
  die(`POST.json is not valid JSON: ${err}`);
}

if (typeof post !== "object" || post === null || Array.isArray(post)) {
  die("POST.json must be a JSON object with a url field");
}
if (typeof post.url !== "string" || !post.url.startsWith("https://")) {
  die("POST.json needs a url that starts with https://");
}

try {
  mkdirSync(outDir, { recursive: true });
  cpSync(postIn, postOut);
} catch (err) {
  die(`could not copy POST.json to ${postOut}: ${err}`);
}
console.log(`POST.json is now at ${postOut}`);
