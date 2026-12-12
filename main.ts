// Entry program for boost-x-daily-20261211-2000.
//
// Job: hand the list of this entry's X posts to the grader. The house reads
// POSTS.json out of this repository itself and scores the posts from X, so
// all this program does is copy the same file into the output directory.
//
// It runs under Node 22 with the standard library only and touches no
// network. The grader launches it as `node /bot/main.ts` from a working
// directory that is not this repository, so the posts file is located from
// this script's own URL, never from a path relative to the working
// directory. The output directory comes from MAKEFUN_OUTPUT_DIR and
// defaults to `out`; the program creates that directory when needed but
// never deletes anything and never changes the output directory itself,
// only the file it writes inside it.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const postsPath = fileURLToPath(new URL("./POSTS.json", import.meta.url));
const postsBytes = readFileSync(postsPath);

// Refuse to hand in a list that is not a list of post addresses.
const parsed = JSON.parse(postsBytes.toString("utf8"));
if (!parsed || !Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold an object with a posts array");
}
if (parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must name 1 to 4 posts");
}
for (const entry of parsed.posts) {
  if (
    typeof entry !== "string" ||
    !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/\w+\/status\/\d+$/.test(
      entry,
    )
  ) {
    throw new Error("every entry in POSTS.json must be an X status URL");
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
mkdirSync(outputDir, { recursive: true });
try {
  chmodSync(outputDir, 0o755);
} catch {
  // The directory may belong to the grader; its own mode is fine.
}

const destination = join(outputDir, "POSTS.json");
writeFileSync(destination, postsBytes);
chmodSync(destination, 0o644);
