import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getEntry, isAllowedPreviewId } from "@/data/library";

const NOSNIFF = { "X-Content-Type-Options": "nosniff" } as const;

function html404(): NextResponse {
  return new NextResponse(
    "<!doctype html><title>Preview unavailable</title><p>Preview unavailable.</p>",
    {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        ...NOSNIFF,
      },
    },
  );
}

function soft404(): NextResponse {
  return new NextResponse(null, {
    status: 404,
    headers: { ...NOSNIFF },
  });
}

function isInsideRoot(targetPath: string, rootPath: string): boolean {
  const resolved = path.resolve(targetPath);
  const root = path.resolve(rootPath);
  const rel = path.relative(root, resolved);
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function contentTypeFor(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".html":
    case ".htm":
      return "text/html; charset=utf-8";
    case ".css":
      return "text/css; charset=utf-8";
    case ".js":
    case ".mjs":
      return "text/javascript; charset=utf-8";
    case ".json":
      return "application/json; charset=utf-8";
    case ".svg":
      return "image/svg+xml";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".gif":
      return "image/gif";
    case ".webp":
      return "image/webp";
    case ".woff":
      return "font/woff";
    case ".woff2":
      return "font/woff2";
    default:
      return "application/octet-stream";
  }
}

function hasUnsafeAssetSegments(segments: string[]): boolean {
  return segments.some(
    (s) =>
      s === ".." ||
      s === "" ||
      s.includes("\0") ||
      s.includes("\\") ||
      path.isAbsolute(s),
  );
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string; asset?: string[] }> },
) {
  const { id, asset } = await ctx.params;

  if (!(await isAllowedPreviewId(id))) {
    return html404();
  }

  const entry = await getEntry(id);
  if (!entry?.path) {
    return html404();
  }

  const entryAbs = path.resolve(process.cwd(), entry.path);
  const pkgDir = path.dirname(entryAbs);

  // HTML document at /preview/{id} (no asset segments)
  if (!asset || asset.length === 0) {
    let html: string;
    try {
      html = await readFile(entryAbs, "utf8");
    } catch {
      return html404();
    }

    if (!/<base\s/i.test(html)) {
      html = html.replace(
        /<head([^>]*)>/i,
        `<head$1><base href="/preview/${encodeURIComponent(id)}/" />`,
      );
    }

    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        ...NOSNIFF,
      },
    });
  }

  if (hasUnsafeAssetSegments(asset)) {
    return soft404();
  }

  const rel = asset.join("/");
  const filePath = path.resolve(pkgDir, rel);
  if (!isInsideRoot(filePath, pkgDir)) {
    return soft404();
  }

  try {
    const body = await readFile(filePath);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": contentTypeFor(filePath),
        ...NOSNIFF,
      },
    });
  } catch {
    return soft404();
  }
}
