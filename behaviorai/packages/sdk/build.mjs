import * as esbuild from "esbuild";
import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";

const shared = {
  entryPoints: ["src/index.ts"],
  bundle: true,
  minify: true,
  sourcemap: true,
  target: ["es2020"],
  // rrweb is a peer dependency — users include it separately
  external: ["rrweb", "@rrweb/types"],
};

// UMD bundle (rrweb expected as global `rrweb`)
await esbuild.build({
  ...shared,
  format: "iife",
  globalName: "BehaviorAI",
  outfile: "dist/behaviorai.umd.js",
  footer: {
    js: `if(typeof module==="object"&&module.exports){module.exports=BehaviorAI}else if(typeof define==="function"&&define.amd){define([],function(){return BehaviorAI})}`,
  },
});

// ESM bundle
await esbuild.build({
  ...shared,
  format: "esm",
  outfile: "dist/behaviorai.esm.js",
});

// Standalone bundle (rrweb included) for users who want a single file
await esbuild.build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  minify: true,
  sourcemap: true,
  target: ["es2020"],
  format: "iife",
  globalName: "BehaviorAI",
  outfile: "dist/behaviorai.standalone.js",
  footer: {
    js: `if(typeof module==="object"&&module.exports){module.exports=BehaviorAI}else if(typeof define==="function"&&define.amd){define([],function(){return BehaviorAI})}`,
  },
});

// Check gzipped size of UMD bundle (without rrweb)
const umdContent = readFileSync("dist/behaviorai.umd.js");
const gzipped = gzipSync(umdContent);
const sizeKB = (gzipped.length / 1024).toFixed(1);
console.log(`UMD bundle (rrweb external): ${(umdContent.length / 1024).toFixed(1)}KB raw, ${sizeKB}KB gzipped`);

const standaloneContent = readFileSync("dist/behaviorai.standalone.js");
const standaloneGz = gzipSync(standaloneContent);
console.log(`Standalone bundle (all-in-one): ${(standaloneContent.length / 1024).toFixed(1)}KB raw, ${(standaloneGz.length / 1024).toFixed(1)}KB gzipped`);

if (gzipped.length > 50 * 1024) {
  console.warn(`⚠ UMD bundle exceeds 50KB gzipped target (${sizeKB}KB)`);
  process.exit(1);
}

console.log("✓ Build complete");
