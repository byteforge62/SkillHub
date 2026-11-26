import test from "node:test";
import assert from "node:assert/strict";

import { detectVideoSource, getSafeEmbedUrl } from "./videoEmbed.js";

test("detects standard and shortened YouTube links", () => {
  const watch = detectVideoSource("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  assert.equal(watch.provider, "youtube");
  assert.equal(watch.id, "dQw4w9WgXcQ");
  assert.equal(watch.embedUrl, "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");

  const short = detectVideoSource("https://youtu.be/dQw4w9WgXcQ?t=30");
  assert.equal(short.id, "dQw4w9WgXcQ");

  const shorts = detectVideoSource("https://youtube.com/shorts/abc123XYZ_-");
  assert.equal(shorts.id, "abc123XYZ_-");

  const embed = detectVideoSource("https://www.youtube.com/embed/dQw4w9WgXcQ");
  assert.equal(embed.embeddable, true);
});

test("detects Vimeo links and player URLs", () => {
  const page = detectVideoSource("https://vimeo.com/76979871");
  assert.equal(page.provider, "vimeo");
  assert.equal(page.embedUrl, "https://player.vimeo.com/video/76979871");

  const player = detectVideoSource("https://player.vimeo.com/video/76979871");
  assert.equal(player.id, "76979871");
});

test("detects direct video files", () => {
  const direct = detectVideoSource("https://cdn.example.com/lessons/intro.mp4");
  assert.equal(direct.provider, "direct");
  assert.equal(direct.embeddable, true);
});

test("unsupported links are not embeddable but keep their watch URL", () => {
  const external = detectVideoSource("https://example.com/recorded-session");
  assert.equal(external.provider, "external");
  assert.equal(external.embeddable, false);
  assert.equal(getSafeEmbedUrl("https://example.com/recorded-session"), null);
  assert.equal(external.watchUrl, "https://example.com/recorded-session");
});

test("rejects invalid and non-http URLs", () => {
  assert.equal(detectVideoSource("not a url").provider, "invalid");
  assert.equal(detectVideoSource("javascript:alert(1)").provider, "invalid");
  assert.equal(detectVideoSource("").provider, "invalid");
  assert.equal(getSafeEmbedUrl("javascript:alert(1)"), null);
});
