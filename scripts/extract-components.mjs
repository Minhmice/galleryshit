#!/usr/bin/env node
/**
 * Extract taxonomy-typed component packages into {hub}/COMPONENTS/.
 *
 * Dependencies (cheerio, zod, commander, fast-glob) resolve from scripts/node_modules
 * — install with: cd scripts && npm install
 * Never add those packages to the Next root package.json.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import {
  isKnownId,
  bucketForId,
  labelForId,
  TAXONOMY_ID_COUNT,
  loadCatalog,
} from "./lib/taxonomy.mjs";
import { assertMeta } from "./lib/component-meta.mjs";

const TRACKER_SRC_RE =
  /googletagmanager\.com|google-analytics\.com|gtag\/js|facebook\.net|connect\.facebook\.net|hotjar\.com|segment\.(com|io)|clarity\.ms/i;
const SKIP_URL_RE = /^(data:|#|mailto:|javascript:|blob:)/i;
const ASSET_EXT_RE =
  /\.(png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mp3|pdf|css|js|mjs|map)(\?|#|$)/i;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dirname, "package.json"));
const { Command } = require("commander");
const cheerio = require("cheerio");
const fg = require("fast-glob");

const KEYWORD_MAP = [
  { re: /\b(navigation-menu|navbar|nav-menu)\b/i, id: "navigation-menu" },
  { re: /\bsidebar\b/i, id: "sidebar" },
  { re: /\bhero\b/i, id: "hero" },
  { re: /\bfooter\b/i, id: "footer" },
  { re: /\bpricing[-_\s]?section\b|\bpricing\b/i, id: "pricing-section" },
  { re: /\bfaq\b/i, id: "faq" },
  { re: /\b(modal|dialog)\b/i, id: "dialog" },
  { re: /\btoast\b/i, id: "toast" },
  { re: /\btabs?\b/i, id: "tabs" },
  { re: /\baccordion\b/i, id: "accordion" },
  { re: /\bform\b/i, id: "form" },
  { re: /\binput\b/i, id: "input" },
  { re: /\bcard\b/i, id: "card" },
  { re: /\btable\b/i, id: "table" },
  { re: /\bavatar\b/i, id: "avatar" },
  { re: /\bbadge\b/i, id: "badge" },
  { re: /\bcta\b|call[-_\s]?to[-_\s]?action/i, id: "cta" },
  { re: /\btestimonial\b/i, id: "testimonial" },
  { re: /\bmarquee\b/i, id: "marquee" },
  { re: /\bfeatures?\b/i, id: "features" },
  { re: /\bbutton\b/i, id: "button" },
  { re: /\baside\b/i, id: "sidebar" },
];

function info(msg) {
  console.log(`INFO  ${msg}`);
}

function pass(msg) {
  console.log(`PASS  ${msg}`);
}

function warn(msg) {
  console.log(`WARN  ${msg}`);
}

function fail(msg) {
  console.error(`FAIL  ${msg}`);
}

function cleanSlug(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function assertUnderRoot(targetPath, rootPath) {
  const resolved = path.resolve(targetPath);
  const root = path.resolve(rootPath);
  const rel = path.relative(root, resolved);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Refusing write outside COMPONENTS/: ${resolved}`);
  }
  return resolved;
}

function isInsideRoot(candidatePath, rootPath) {
  const resolved = path.resolve(candidatePath);
  const root = path.resolve(rootPath);
  const rel = path.relative(root, resolved);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

/** Adapt asset-harvest safeName for path or absolute URL keys. */
function safeName(urlOrPath) {
  let pathname = String(urlOrPath);
  try {
    pathname = new URL(urlOrPath, "https://extract.local").pathname;
  } catch {
    /* keep raw */
  }
  const ext = path.extname(pathname).slice(0, 12);
  const base =
    path
      .basename(pathname, ext)
      .replace(/[^a-z0-9._-]+/gi, "-")
      .slice(0, 80) || "asset";
  const hash = crypto.createHash("sha1").update(String(urlOrPath)).digest("hex").slice(0, 10);
  return `${base}-${hash}${ext || ".bin"}`;
}

function resolveMirrorFile(siteRoot, rawUrl, pageFile) {
  const value = String(rawUrl || "").trim();
  if (!value || SKIP_URL_RE.test(value)) {
    return { kind: "skip" };
  }

  let candidate;
  if (/^https?:\/\//i.test(value)) {
    try {
      const u = new URL(value);
      // Only map same-origin-looking absolute URLs to site/ when path is local-like
      candidate = path.join(siteRoot, decodeURIComponent(u.pathname).replace(/^\/+/, ""));
    } catch {
      return { kind: "unresolved", reason: value };
    }
  } else if (value.startsWith("//")) {
    return { kind: "unresolved", reason: value };
  } else if (value.startsWith("/")) {
    candidate = path.join(siteRoot, decodeURIComponent(value.slice(1)));
  } else {
    const pageDir = path.dirname(pageFile);
    candidate = path.resolve(pageDir, decodeURIComponent(value.split("?")[0].split("#")[0]));
  }

  // Strip query/hash leftovers from filesystem path
  candidate = candidate.split("?")[0].split("#")[0];

  if (!isInsideRoot(candidate, siteRoot)) {
    return { kind: "unresolved", reason: `${value} (path escapes site/)` };
  }
  if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
    return { kind: "unresolved", reason: value };
  }
  return { kind: "file", absPath: candidate, key: value };
}

function signalText($el) {
  const cls = $el.attr("class") || "";
  const id = $el.attr("id") || "";
  const role = $el.attr("role") || "";
  const tag = ($el.prop("tagName") || "").toLowerCase();
  const aria = $el.attr("aria-label") || "";
  return `${tag} ${role} ${id} ${cls} ${aria}`;
}

function classifySignal(text, tag, role) {
  // Strong element/role landmarks win alone (avoid secondary keyword collisions like button+cta)
  if (tag === "nav" || role === "navigation") {
    if (isKnownId("navigation-menu")) {
      return [{ id: "navigation-menu", confidence: "high", why: "nav landmark" }];
    }
  }
  if (tag === "footer" || role === "contentinfo") {
    if (isKnownId("footer")) {
      return [{ id: "footer", confidence: "high", why: "footer landmark" }];
    }
  }
  if (tag === "button" || role === "button") {
    if (isKnownId("button")) {
      return [{ id: "button", confidence: "high", why: "button element" }];
    }
  }
  if (tag === "aside") {
    if (isKnownId("sidebar")) {
      return [{ id: "sidebar", confidence: "high", why: "aside landmark" }];
    }
  }

  // Explicit ambiguity markers never force-fit into a taxonomy id
  if (/\bambiguous-mashup\b/i.test(text) || /\bdata-extract\b/i.test(text) && /\bambiguous\b/i.test(text)) {
    return [];
  }

  const hits = [];
  for (const rule of KEYWORD_MAP) {
    if (rule.re.test(text) && isKnownId(rule.id)) {
      const conf = /hero|sidebar|footer/i.test(text) ? "high" : "medium";
      if (!hits.some((h) => h.id === rule.id)) {
        hits.push({ id: rule.id, confidence: conf, why: `keyword→${rule.id}` });
      }
    }
  }

  const rank = { high: 3, medium: 2, low: 1 };
  const byId = new Map();
  for (const h of hits) {
    const prev = byId.get(h.id);
    if (!prev || rank[h.confidence] > rank[prev.confidence]) byId.set(h.id, h);
  }
  return [...byId.values()];
}

/** RESEARCH Pattern 4: composite layout with competing affordances. */
function looksComposite($el) {
  const linkCount = $el.find("a[href]").length;
  const hasAction =
    $el.find(
      "button, [role=button], a[class*='button'], a[class*='cta'], a[class*='action'], [class*='btn']",
    ).length >= 1;
  const hasMedia = $el.find("img, video, picture, svg").length >= 1;
  const childBlocks = $el.children().length;
  const signals = [linkCount >= 2, hasAction, hasMedia].filter(Boolean).length;
  return signals >= 2 && childBlocks >= 2;
}

function collectCandidates($, max) {
  const selectors = [
    "nav",
    "header",
    "footer",
    "aside",
    "button",
    "[role=button]",
    "[role=navigation]",
    "section.hero, section[id*='hero'], [class*='hero']",
    "[class*='sidebar']",
    "[class*='button']",
    "[data-extract='ambiguous']",
    "#ambiguous-mashup",
  ];
  const seenHtml = new Set();
  const out = [];

  for (const sel of selectors) {
    $(sel).each((_, el) => {
      if (out.length >= max) return false;
      const $el = $(el);
      const html = $.html(el);
      if (!html || html.length < 20) return;
      const digest = html.replace(/\s+/g, " ").trim();
      if (seenHtml.has(digest)) return;
      seenHtml.add(digest);

      const tag = (el.tagName || "").toLowerCase();
      const role = $el.attr("role") || "";
      const text = signalText($el);
      const hits = classifySignal(text, tag, role);
      out.push({ $el, el, html, tag, role, text, hits });
    });
  }
  return out.slice(0, max);
}

function pickClassification(candidate) {
  const explicitAmbiguous =
    candidate.$el.attr("data-extract") === "ambiguous" ||
    (candidate.$el.attr("id") || "") === "ambiguous-mashup";

  if (explicitAmbiguous) {
    return {
      kind: "needs-review",
      taxonomyId: null,
      confidence: "low",
      notes:
        "Explicit ambiguous/mashup region — competing card/button/nav-like signals; refuse force-fit taxonomy",
    };
  }

  const hits = candidate.hits.filter((h) => isKnownId(h.id));
  if (hits.length === 0) {
    return {
      kind: "needs-review",
      taxonomyId: null,
      confidence: "low",
      notes: `No known taxonomy match for ${candidate.tag || "region"} (${candidate.text.slice(0, 80)})`,
    };
  }
  if (hits.length > 1) {
    const ids = hits.map((h) => h.id).join(", ");
    return {
      kind: "needs-review",
      taxonomyId: null,
      confidence: "low",
      notes: `Ambiguous types: ${ids}`,
    };
  }
  const hit = hits[0];
  if (hit.confidence === "low") {
    return {
      kind: "needs-review",
      taxonomyId: null,
      confidence: "low",
      notes: `Low confidence for ${hit.id}: ${hit.why}`,
    };
  }
  // Medium keyword alone on a composite layout → needs-review (Pattern 4 / D-11)
  if (hit.confidence === "medium" && looksComposite(candidate.$el)) {
    return {
      kind: "needs-review",
      taxonomyId: null,
      confidence: "medium",
      notes: `Composite layout conflicts with single ${hit.id} keyword (${hit.why})`,
    };
  }
  return {
    kind: "typed",
    taxonomyId: hit.id,
    confidence: hit.confidence,
    notes: "",
  };
}

function localSlugFor(candidate, taxonomyId, used) {
  const base =
    cleanSlug(
      candidate.$el.attr("id") ||
        candidate.$el.attr("aria-label") ||
        (taxonomyId === "button"
          ? candidate.$el.text() || "primary-cta"
          : taxonomyId === "navigation-menu"
            ? "primary"
            : taxonomyId || candidate.tag || "region"),
    ) || "region";
  let slug = base;
  let n = 2;
  while (used.has(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  used.add(slug);
  return slug;
}

function stripTrackerScripts($root) {
  $root("script[src]").each((_, el) => {
    const src = $root(el).attr("src") || "";
    if (TRACKER_SRC_RE.test(src)) {
      $root(el).remove();
    }
  });
}

function rewriteCssUrls(cssText, mapUrl) {
  return cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, quote, raw) => {
    const mapped = mapUrl(raw.trim());
    if (!mapped) return full;
    return `url(${quote || ""}${mapped}${quote || ""})`;
  });
}

function collectRelevantCss($, candidate) {
  const classes = new Set();
  const ids = new Set();
  candidate.$el.find("*").addBack().each((_, el) => {
    const $el = $(el);
    const id = $el.attr("id");
    if (id) ids.add(id);
    const cls = $el.attr("class") || "";
    for (const c of cls.split(/\s+/).filter(Boolean)) classes.add(c);
  });

  const chunks = [];
  $("style").each((_, el) => {
    const text = $(el).html() || "";
    if (!text.trim()) return;
    // Prefer rules mentioning harvested classes/ids; otherwise keep full block for small pages
    const rules = text.split(/}/).map((r) => r.trim()).filter(Boolean);
    const kept = [];
    for (const rule of rules) {
      const sel = rule.split("{")[0] || "";
      const hit =
        [...classes].some((c) => sel.includes(`.${c}`)) ||
        [...ids].some((id) => sel.includes(`#${id}`)) ||
        /\b(body|html|:root)\b/.test(sel);
      if (hit) kept.push(rule.includes("{") ? `${rule}}` : rule);
    }
    if (kept.length > 0) {
      chunks.push(kept.join("\n"));
    } else if (classes.size === 0 && ids.size === 0) {
      chunks.push(text.trim());
    }
  });

  // Local stylesheets under site/ are harvested in writePackage via link[href]
  return chunks.join("\n\n").trim();
}

function looksLikePackagedAsset(url) {
  const value = String(url || "");
  return ASSET_EXT_RE.test(value) || /\/assets\//i.test(value);
}

function createAssetRewriter({ siteRoot, pageFile, assetsDir, relAssets }) {
  const cache = new Map();
  const unresolved = [];
  const writtenRel = [];

  function mapUrl(rawUrl, { requireAssetShape = false } = {}) {
    const value = String(rawUrl || "").trim();
    if (!value || SKIP_URL_RE.test(value)) return null;
    if (requireAssetShape && !looksLikePackagedAsset(value)) return null;
    if (cache.has(value)) return cache.get(value);

    const resolved = resolveMirrorFile(siteRoot, value, pageFile);
    if (resolved.kind === "skip") {
      cache.set(value, null);
      return null;
    }
    if (resolved.kind === "unresolved") {
      unresolved.push(resolved.reason);
      cache.set(value, null);
      return null;
    }

    const name = safeName(resolved.key || value);
    const destAbs = path.join(assetsDir, name);
    fs.mkdirSync(assetsDir, { recursive: true });
    if (!fs.existsSync(destAbs)) {
      fs.copyFileSync(resolved.absPath, destAbs);
    }
    const rel = `./assets/${name}`;
    const metaRel = `assets/${name}`;
    if (!relAssets.has(metaRel)) {
      relAssets.add(metaRel);
      writtenRel.push(metaRel);
    }
    cache.set(value, rel);
    return rel;
  }

  return { mapUrl, unresolved, writtenRel };
}

function rewriteDomUrls($frag, mapUrl) {
  $frag("[src]").each((_, el) => {
    const val = $frag(el).attr("src");
    if (!val || SKIP_URL_RE.test(val)) return;
    const mapped = mapUrl(val);
    if (mapped) $frag(el).attr("src", mapped);
  });

  $frag("[poster]").each((_, el) => {
    const val = $frag(el).attr("poster");
    if (!val || SKIP_URL_RE.test(val)) return;
    const mapped = mapUrl(val);
    if (mapped) $frag(el).attr("poster", mapped);
  });

  $frag("source[srcset], img[srcset]").each((_, el) => {
    const val = $frag(el).attr("srcset");
    if (!val) return;
    const next = val
      .split(",")
      .map((part) => {
        const trimmed = part.trim();
        if (!trimmed) return trimmed;
        const bits = trimmed.split(/\s+/);
        const url = bits[0];
        const mapped = mapUrl(url);
        if (!mapped) return trimmed;
        bits[0] = mapped;
        return bits.join(" ");
      })
      .join(", ");
    $frag(el).attr("srcset", next);
  });

  $frag("link[href]").each((_, el) => {
    const rel = ($frag(el).attr("rel") || "").toLowerCase();
    const href = $frag(el).attr("href");
    if (!href || SKIP_URL_RE.test(href)) return;
    // Package uses ./styles.css — drop stylesheet links after CSS harvest
    if (rel.includes("stylesheet")) {
      $frag(el).remove();
      return;
    }
    const mapped = mapUrl(href, { requireAssetShape: true });
    if (mapped) $frag(el).attr("href", mapped);
  });

  $frag("[style]").each((_, el) => {
    const style = $frag(el).attr("style");
    if (!style || !/url\(/i.test(style)) return;
    $frag(el).attr("style", rewriteCssUrls(style, mapUrl));
  });
}

function harvestLinkedStylesheets($, siteRoot, pageFile, mapUrl) {
  const chunks = [];
  $("link[rel~='stylesheet'][href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href || SKIP_URL_RE.test(href)) return;
    const resolved = resolveMirrorFile(siteRoot, href, pageFile);
    if (resolved.kind === "file") {
      try {
        const css = fs.readFileSync(resolved.absPath, "utf8");
        chunks.push(rewriteCssUrls(css, mapUrl));
      } catch {
        mapUrl(href); // records unresolved if needed
      }
    } else if (resolved.kind === "unresolved") {
      mapUrl(href);
    }
  });
  return chunks;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** UI-SPEC extract-owned amber chrome — needs-review packages only. */
function needsReviewPlacardHtml(localSlug, confidence) {
  return `<aside class="extract-needs-review-placard" data-extract-chrome="needs-review" aria-label="Needs review">
  <div class="extract-needs-review-bar">
    <strong class="extract-needs-review-title">Needs review</strong>
    <span class="extract-needs-review-slug"> · ${escapeHtml(localSlug)}</span>
    <span class="extract-needs-review-conf">confidence: ${escapeHtml(confidence)}</span>
  </div>
  <p class="extract-needs-review-body">This extract could not be mapped to a <code>components.md</code> type. Open <code>meta.json</code> notes, then re-extract or reclassify before sync.</p>
</aside>`;
}

const NEEDS_REVIEW_PLACARD_CSS = `/* extract-owned chrome — do not apply to harvested body styles */
.extract-needs-review-placard {
  font-family: system-ui, -apple-system, sans-serif;
  margin: 0 0 16px;
  border: 1px solid oklch(0.75 0.12 75);
  background: oklch(0.213 0 0);
  color: oklch(0.968 0.001 286.375);
}
.extract-needs-review-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 8px 16px;
  border-bottom: 1px solid oklch(0.75 0.12 75 / 0.45);
  font-size: 12px;
  font-weight: 400;
  line-height: 1.4;
}
.extract-needs-review-title {
  font-weight: 600;
  color: oklch(0.75 0.12 75);
}
.extract-needs-review-conf {
  margin-left: auto;
  color: oklch(0.623 0 0);
}
.extract-needs-review-body {
  margin: 0;
  padding: 12px 16px 16px;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.5;
  color: oklch(0.623 0 0);
}
.extract-needs-review-body code {
  font-size: 0.92em;
  color: oklch(0.968 0.001 286.375);
}
`;

function writePackage({
  hub,
  componentsRoot,
  cloneSlug,
  sourceUrl,
  classification,
  candidate,
  localSlug,
  $,
  pageFile,
  siteRoot,
}) {
  let relDir;
  let category;
  let type;
  let taxonomyId = classification.taxonomyId;
  let id;

  if (classification.kind === "typed") {
    const bucket = bucketForId(taxonomyId);
    if (!bucket) {
      throw new Error(`No bucket for taxonomy id ${taxonomyId}`);
    }
    category = bucket;
    type = taxonomyId;
    id = `${taxonomyId}--${localSlug}`;
    relDir = path.join(bucket, id);
  } else {
    category = "needs-review";
    type = "untyped";
    taxonomyId = null;
    id = localSlug;
    relDir = path.join("needs-review", id);
  }

  const pkgDir = assertUnderRoot(path.join(componentsRoot, relDir), componentsRoot);
  if (fs.existsSync(pkgDir)) {
    info(`Replacing existing package ${relDir.replace(/\\/g, "/")}`);
    fs.rmSync(pkgDir, { recursive: true, force: true });
  }
  fs.mkdirSync(pkgDir, { recursive: true });

  const label =
    classification.kind === "typed"
      ? labelForId(classification.taxonomyId) || classification.taxonomyId
      : localSlug;

  const assetsDir = path.join(pkgDir, "assets");
  const relAssets = new Set();
  const rewriter = createAssetRewriter({
    siteRoot,
    pageFile,
    assetsDir,
    relAssets,
  });

  // Wrap fragment for cheerio rewrite + tracker strip
  const $frag = cheerio.load(`<div id="__extract_root">${candidate.html}</div>`, {
    xml: false,
  });
  stripTrackerScripts($frag);
  rewriteDomUrls($frag, rewriter.mapUrl);
  const inner = $frag("#__extract_root").html() || "";

  let stylesRaw = collectRelevantCss($, candidate);
  const linkedCss = harvestLinkedStylesheets($, siteRoot, pageFile, rewriter.mapUrl);
  if (linkedCss.length) {
    stylesRaw = [stylesRaw, ...linkedCss].filter(Boolean).join("\n\n");
  }
  let stylesCss = stylesRaw
    ? rewriteCssUrls(stylesRaw, rewriter.mapUrl)
    : "";

  const noteParts = [];
  if (classification.notes) noteParts.push(classification.notes);
  if (!stylesCss.trim()) {
    stylesCss = `/* styles deferred or empty — see meta.notes */\n`;
    noteParts.push("CSS harvest empty — styles.css is a deferred stub.");
  }
  if (rewriter.unresolved.length > 0) {
    const uniq = [...new Set(rewriter.unresolved)];
    const list = uniq.slice(0, 8).join("; ");
    noteParts.push(`Unresolved asset URLs (not rewritten): ${list}`);
    for (const u of uniq) {
      warn(`unresolved asset in ${relDir.replace(/\\/g, "/")}: ${u}`);
    }
  }

  const isNeedsReview = classification.kind === "needs-review";
  if (isNeedsReview) {
    stylesCss = `${NEEDS_REVIEW_PLACARD_CSS}\n${stylesCss}`;
  }

  const placard = isNeedsReview
    ? `${needsReviewPlacardHtml(localSlug, classification.confidence)}\n`
    : "";

  const previewHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(label)}</title>
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
${placard}${inner}
</body>
</html>
`;

  const meta = assertMeta({
    id,
    cloneSlug,
    sourceUrl: sourceUrl || null,
    category,
    type,
    label,
    taxonomyId,
    confidence: classification.confidence,
    preview: { entry: "preview.html" },
    assets: rewriter.writtenRel,
    extractedAt: new Date().toISOString(),
    schemaVersion: 1,
    notes: noteParts.join(" "),
  });

  fs.writeFileSync(path.join(pkgDir, "meta.json"), `${JSON.stringify(meta, null, 2)}\n`);
  fs.writeFileSync(path.join(pkgDir, "preview.html"), previewHtml);
  fs.writeFileSync(path.join(pkgDir, "styles.css"), stylesCss.endsWith("\n") ? stylesCss : `${stylesCss}\n`);

  // Drop empty assets/ if nothing copied
  if (fs.existsSync(assetsDir) && fs.readdirSync(assetsDir).length === 0) {
    fs.rmSync(assetsDir, { recursive: true, force: true });
  }

  return { relDir: relDir.replace(/\\/g, "/"), meta, kind: classification.kind };
}

function validateHub(hubPath) {
  const hub = path.resolve(hubPath);
  if (!fs.existsSync(hub) || !fs.statSync(hub).isDirectory()) {
    fail(
      `Clone hub not found: ${hubPath}. Pass a directory that contains RECON/ and/or site/.`,
    );
    process.exit(1);
  }
  const hasRecon = fs.existsSync(path.join(hub, "RECON"));
  const hasSite = fs.existsSync(path.join(hub, "site"));
  if (!hasRecon && !hasSite) {
    fail(
      `Clone hub not found: ${hubPath}. Pass a directory that contains RECON/ and/or site/.`,
    );
    process.exit(1);
  }
  return hub;
}

async function loadOfflineHtml(hub) {
  const siteDir = path.join(hub, "site");
  if (!fs.existsSync(siteDir)) return [];
  const files = await fg("**/*.html", {
    cwd: siteDir,
    absolute: true,
    onlyFiles: true,
  });
  files.sort((a, b) => {
    const aIdx = path.basename(a).toLowerCase() === "index.html" ? 0 : 1;
    const bIdx = path.basename(b).toLowerCase() === "index.html" ? 0 : 1;
    return aIdx - bIdx || a.localeCompare(b);
  });
  return files.map((file) => ({
    file,
    html: fs.readFileSync(file, "utf8"),
  }));
}

async function loadLiveHtml(url) {
  try {
    const { loadPlaywright, launchChromium } = await import(
      "./lib/playwright-loader.mjs"
    );
    const { chromium } = loadPlaywright();
    const browser = await launchChromium(chromium);
    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
      const html = await page.content();
      return [{ file: url, html }];
    } finally {
      await browser.close();
    }
  } catch (err) {
    throw new Error(
      `Live capture failed (${err.message}). Install Playwright for --live or provide offline site/ HTML.`,
    );
  }
}

async function main() {
  const program = new Command();
  program
    .name("extract-components")
    .description(
      "Extract taxonomy-typed component packages into COMPONENTS/ under a clone hub.",
    )
    .argument(
      "<clone-hub>",
      "Path to clone hub (directory with RECON/ and/or mirrored site/).",
    )
    .option(
      "--live",
      "Capture with Playwright when mirror HTML is missing. Offline mirror is the default.",
    )
    .option(
      "--url <url>",
      "Source URL metadata / live target; does not write to Gallery library/.",
    )
    .option("--max <n>", "Maximum candidate regions per page", "15")
    .addHelpText(
      "after",
      `
Notes:
  - Deps resolve from scripts/node_modules (cd scripts && npm install).
  - Re-run replaces matching package folders under COMPONENTS/.
  - Never writes to repo-root library/ (sync is Phase 3).
`,
    )
    .parse(process.argv);

  const hubArg = program.args[0];
  const opts = program.opts();
  const max = Math.max(1, Number.parseInt(opts.max, 10) || 15);
  const hub = validateHub(hubArg);
  const cloneSlug = cleanSlug(path.basename(hub)) || "clone";
  const componentsRoot = path.join(hub, "COMPONENTS");
  const catalog = loadCatalog();
  if ((catalog.ids?.length ?? 0) !== TAXONOMY_ID_COUNT) {
    throw new Error(
      `taxonomy-catalog.json has ${catalog.ids?.length} ids (expected ${TAXONOMY_ID_COUNT})`,
    );
  }

  let mode = "offline";
  let pages = await loadOfflineHtml(hub);
  if (pages.length === 0) {
    if (opts.live) {
      if (!opts.url) {
        fail("Missing --url for live capture when hub has no site/**/*.html.");
        process.exit(1);
      }
      mode = "live";
      pages = await loadLiveHtml(opts.url);
    } else {
      warn(
        "No components extracted. Check mirror HTML under the hub (site/ or RECON/) or pass a live capture flag.",
      );
      fail(
        "extract-components failed: empty mirror HTML (pass --live --url <url> or add site/**/*.html)",
      );
      process.exit(1);
    }
  }

  info(`hub ${hub}`);
  info(`mode ${mode}`);
  info(`taxonomy source scripts/lib/taxonomy-catalog.json (${TAXONOMY_ID_COUNT} ids)`);
  info("slicing candidates");

  // Fresh COMPONENTS/ each run so manifest items match packages on disk (no stale leftovers)
  if (fs.existsSync(componentsRoot)) {
    fs.rmSync(componentsRoot, { recursive: true, force: true });
  }
  fs.mkdirSync(componentsRoot, { recursive: true });

  const siteRoot = path.join(hub, "site");
  const usedSlugs = new Set();
  const written = [];
  let typedCount = 0;
  let reviewCount = 0;

  for (const page of pages) {
    const $ = cheerio.load(page.html);
    const candidates = collectCandidates($, max);
    for (const candidate of candidates) {
      const classification = pickClassification(candidate);
      // Prefer typed packages for EXT-01 acceptance; still allow needs-review
      const slug = localSlugFor(
        candidate,
        classification.taxonomyId,
        usedSlugs,
      );
      const result = writePackage({
        hub,
        componentsRoot,
        cloneSlug,
        sourceUrl: opts.url || null,
        classification,
        candidate,
        localSlug: slug,
        $,
        pageFile: page.file,
        siteRoot: fs.existsSync(siteRoot) ? siteRoot : path.dirname(page.file),
      });
      written.push(result);
      if (result.kind === "typed") {
        typedCount += 1;
        pass(result.relDir);
      } else {
        reviewCount += 1;
        warn(`needs-review ← ${slug}: ${result.meta.notes.slice(0, 120)}`);
      }
    }
  }

  const manifest = {
    schemaVersion: 1,
    cloneSlug,
    sourceUrl: opts.url || null,
    extractedAt: new Date().toISOString(),
    mode,
    items: written.map((w) => ({
      id: w.meta.id,
      path: w.relDir,
      taxonomyId: w.meta.taxonomyId,
      category: w.meta.category,
      type: w.meta.type,
      confidence: w.meta.confidence,
    })),
  };
  const manifestPath = assertUnderRoot(
    path.join(componentsRoot, "manifest.json"),
    componentsRoot,
  );
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  if (written.length === 0) {
    warn(
      "No components extracted. Check mirror HTML under the hub (site/ or RECON/) or pass a live capture flag.",
    );
    process.exit(0);
  }

  if (reviewCount > 0) {
    warn(
      `Extracted ${written.length} package(s); ${reviewCount} need review → COMPONENTS/needs-review/`,
    );
  } else {
    pass(`Extracted ${written.length} package(s) → ${path.join(hub, "COMPONENTS")}`);
  }
  info(
    `bucket counts typed=${typedCount} needs-review=${reviewCount}`,
  );
}

main().catch((error) => {
  fail(`extract-components failed: ${error.message}`);
  process.exit(1);
});
