#!/usr/bin/env node
// Run against `next start`, not the dev server: the production device gate matters.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import http from "node:http";
import https from "node:https";

const origin = process.argv[2] || "http://127.0.0.1:3000";
const routes = [
  "/",
  "/about",
  "/explore",
  "/principles",
  "/updates",
  "/updates/archive",
  "/architect/login",
  "/download",
  "/journeys",
  "/architect",
  ...["tempus", "hope", "vitae", "arcnet", "mana"].map(
    (slug) => `/explore/${slug}`,
  ),
];
const agents = {
  desktop: "Mozilla/5.0 (X11; Linux x86_64)",
  mobile: "Mozilla/5.0 (Linux; Android 14) Mobile",
};
let checks = 0;
// Native fetch can override Host with the URL hostname. Use an HTTP request
// here so this test actually exercises the production domain rules locally.
function requestHost(path, host, userAgent) {
  const url = new URL(path, origin);
  return new Promise((resolve, reject) => {
    const request = (url.protocol === "https:" ? https : http).get(
      url,
      {
        headers: { Host: host, "User-Agent": userAgent },
      },
      (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () =>
          resolve({ status: response.statusCode, body: Buffer.concat(chunks) }),
        );
        response.on("error", reject);
      },
    );
    request.setTimeout(15000, () =>
      request.destroy(new Error("Host probe timed out")),
    );
    request.on("error", reject);
  });
}
// Host routing is exercised against the production server, not a mock of
// next.config. Similar names must not acquire another hostname's landing page.
for (const ua of Object.values(agents)) {
  for (const [host, heading] of [
    ["the-arcanum.net", "The Arcanum"],
    ["updates.the-arcanum.net", "Current"],
    ["journeys.the-arcanum.net", "Go somewhere. Come back with a question."],
    ["architect.the-arcanum.net", "Follow the build."],
    ["architectXthe-arcanumYnet", "The Arcanum"],
    ["journeysXthe-arcanumYnet", "The Arcanum"],
    ["journeys.the-arcanum.net.example.org", "The Arcanum"],
  ]) {
    const response = await requestHost("/?from=verification", host, ua);
    assert.equal(
      response.status,
      200,
      `${host} landing remains directly available`,
    );
    const html = response.body.toString("utf8");
    assert.ok(
      html.match(/<h1[\s\S]*?<\/h1>/)?.[0].includes(heading),
      `${host} has the intended landing`,
    );
    if (heading === "The Arcanum") {
      assert.match(html, /<main id="stage" data-scene="1"/);
      assert.match(html, /For Human Being\./);
      assert.match(
        html,
        /<a data-install href="\/updates\?source=pwa">Install Current<\/a>/,
      );
      assert.match(html, /href="\/updates\/manifest.webmanifest"/);
      assert.doesNotMatch(html, /\.apk\b/i);
    }
    if (host === "updates.the-arcanum.net") {
      assert.match(html, /class="current-lockup"/);
      assert.match(html, /href="\/updates" aria-label="The Arcanum — The Current"/);
      assert.doesNotMatch(html, /class="public-header"/);
    } else {
      assert.ok(
        html.includes('href="https://the-arcanum.net/"'),
        "Website lanes can return to Arcanum",
      );
    }
    if (host === "architect.the-arcanum.net") {
      assert.doesNotMatch(
        html,
        /app\.notion\.com|drive\.google\.com|docs\.google\.com|chatgpt\.com\/agents/,
        "Public dashboard excludes private provider links",
      );
      assert.match(html, /That access system is not implemented here/);
    }
    checks++;
  }
}
const baseline = JSON.parse(
  await readFile(
    new URL(
      "../docs/specs/public-site/cinematic-homepage-receipt.json",
      import.meta.url,
    ),
  ),
);
for (const ua of Object.values(agents)) {
  for (const [name, sha] of Object.entries(baseline.publicFiles)) {
    const response = await requestHost(
      `/experience/v07/${name}`,
      "the-arcanum.net",
      ua,
    );
    assert.equal(response.status, 200, `${name} is publicly reachable`);
    assert.equal(
      createHash("sha256").update(response.body).digest("hex"),
      sha,
      `${name} matches the selected release artifact`,
    );
    checks++;
  }
}
const approvedRelease = JSON.parse(
  await readFile(
    new URL("../apps/web/public/updates/release.json", import.meta.url),
  ),
);
for (const path of [
  "/updates/release.json",
  new URL(approvedRelease.manifestUrl).pathname,
  new URL(approvedRelease.apkUrl).pathname,
]) {
  const response = await requestHost(
    path,
    "updates.the-arcanum.net",
    agents.desktop,
  );
  assert.equal(
    response.status,
    200,
    `${path} has no redirect after hostname routing`,
  );
  const bytes = response.body;
  const original = await readFile(
    new URL(`../apps/web/public${path}`, import.meta.url),
  );
  assert.deepEqual(bytes, original, `${path} bytes remain unchanged`);
  if (path.endsWith(".apk")) {
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      approvedRelease.sha256,
    );
  }
  checks++;
}
for (const [device, ua] of Object.entries(agents)) {
  const artworkPath = "/art/hope-architect-v2.png";
  const artwork = await requestHost(artworkPath, "the-arcanum.net", ua);
  assert.equal(
    artwork.status,
    200,
    `${device} public artwork bypasses the alpha gate`,
  );
  assert.deepEqual(
    artwork.body,
    await readFile(
      new URL(`../apps/web/public${artworkPath}`, import.meta.url),
    ),
    "Approved artwork is served intact",
  );
  const optimizedArt = await fetch(
    new URL(
      `/_next/image?url=${encodeURIComponent(artworkPath)}&w=1200&q=75`,
      origin,
    ),
    { headers: { "User-Agent": ua } },
  );
  assert.equal(
    optimizedArt.status,
    200,
    `${device} responsive artwork can be optimized`,
  );
  assert.match(optimizedArt.headers.get("content-type"), /^image\//);
  checks += 2;
  for (const file of [
    "native-mark.svg",
    "hope-pearl.svg",
    "hope-subject.svg",
    "icon-192.png",
  ]) {
    const asset = await fetch(new URL(`/current-icons/${file}`, origin), {
      headers: { "User-Agent": ua },
      redirect: "manual",
    });
    assert.equal(asset.status, 200, `${device} ${file} is directly public`);
    assert.match(asset.headers.get("content-type"), /^image\//);
    checks++;
  }
  for (const path of routes) {
    const response = await fetch(new URL(path, origin), {
      headers: { "User-Agent": ua },
      redirect: "manual",
    });
    assert.equal(
      response.status,
      200,
      `${device} ${path} must be directly public`,
    );
    const html = await response.text();
    if (path === "/") {
      assert.equal(
        createHash("sha256").update(html).digest("hex"),
        baseline.publicFiles["index.html"],
        "The root serves the exact cinematic homepage",
      );
    } else {
      assert.match(html, /id="public-main"/, `${path} has public content`);
    }
    assert.equal(
      (html.match(/<h1[ >]/g) || []).length,
      1,
      `${path} has one primary heading`,
    );
    assert.match(
      html,
      /name="viewport"[^>]*user-scalable=yes/,
      `${path} permits zoom`,
    );
    for (const link of html.matchAll(/href="(\/[^"?#]*)[^"]*"/g)) {
      if (link[1].startsWith("/current-icons/")) {
        const icon = await fetch(new URL(link[1], origin), {
          headers: { "User-Agent": ua },
          redirect: "manual",
        });
        assert.equal(icon.status, 200, `${device} ${link[1]} is reachable`);
        assert.match(icon.headers.get("content-type"), /^image\//);
        continue;
      }
      if (
        link[1].startsWith("/_next/") ||
        link[1].startsWith("/experience/v07/") ||
        /\.(svg|ico|json)$/.test(link[1]) ||
        link[1] === "/updates/manifest.webmanifest"
      )
        continue;
      if (
        !routes.includes(link[1]) &&
        /^\/updates\/[a-z0-9-]+$/.test(link[1])
      ) {
        const detail = await fetch(new URL(link[1], origin), {
          headers: { "User-Agent": ua },
          redirect: "manual",
        });
        assert.equal(
          detail.status,
          200,
          `${path} links to a directly public update: ${link[1]}`,
        );
      } else {
        assert.ok(
          routes.includes(link[1]),
          `${path} links to a known public route: ${link[1]}`,
        );
      }
    }
    if (path === "/download") {
      const listing = await fetch(new URL("/updates/release.json", origin), {
        redirect: "manual",
      });
      assert.equal(listing.status, 200, "Release listing is directly public");
      assert.match(listing.headers.get("cache-control"), /no-store/);
      assert.match(listing.headers.get("cache-control"), /max-age=0/);
      const release = await listing.json();
      assert.match(html, /Approved development release/);
      assert.ok(
        html.includes(`href="${release.apkUrl}"`),
        "Page APK agrees with approved listing",
      );
      assert.ok(
        html.includes(release.sha256),
        "Page hash agrees with approved listing",
      );
      assert.ok(
        html.includes(release.signerSha256),
        "Page signer agrees with approved listing",
      );
      assert.ok(
        html.includes(`href="${release.manifestUrl}"`),
        "Page manifest agrees with approved listing",
      );
    }
    checks++;
  }
}
const currentManifestResponse = await fetch(
  new URL("/updates/manifest.webmanifest", origin),
);
assert.equal(currentManifestResponse.status, 200);
assert.match(
  currentManifestResponse.headers.get("content-type"),
  /application\/manifest\+json/,
);
const currentManifest = await currentManifestResponse.json();
assert.match(currentManifest.name, /^The Current(?: Preview)?$/);
assert.equal(currentManifest.id, "/updates");
assert.equal(currentManifest.scope, "/updates");
assert.equal(currentManifest.start_url, "/updates?source=pwa");
for (const ua of Object.values(agents)) {
  const entry = await requestHost(
    currentManifest.start_url,
    "the-arcanum.net",
    ua,
  );
  assert.equal(entry.status, 200);
  assert.match(entry.body.toString("utf8"), /class="current-lockup"/);
  checks++;
}
checks++;
const logResponse = await fetch(new URL("/site-log.json", origin));
assert.equal(logResponse.status, 200);
assert.match(logResponse.headers.get("content-type"), /application\/json/);
assert.match(logResponse.headers.get("cache-control"), /max-age=0/);
const log = await logResponse.json();
assert.equal(log.schema, "arcanum.public-site-log/v1");
assert.equal(log.apkPublication, "verified-development-candidate");
assert.equal(log.authorityEffect, "none");
assert.match(log.scope, /not a TempusAnchor/);
assert.equal(
  new Set(log.entries.map((entry) => entry.id)).size,
  log.entries.length,
);
for (const entry of log.entries)
  assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/);
checks++;
for (const path of ["/app", "/alpha"]) {
  const response = await fetch(new URL(path, origin), {
    headers: { "User-Agent": agents.desktop },
    redirect: "manual",
  });
  assert.equal(response.status, 307, "Existing desktop alpha gate must remain");
  assert.equal(
    new URL(response.headers.get("location"), origin).pathname,
    "/mobile-only",
  );
  checks++;
}
console.log(
  `PASS public site: ${checks} route/log/gate cases, both device classes; verified development APK offered.`,
);
