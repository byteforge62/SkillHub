import test from "node:test";
import assert from "node:assert/strict";

import {
  detectVideoSource,
  formatTimecode,
  getSafeEmbedUrl,
  parseTimecode,
} from "./videoEmbed.js";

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

test("parses and formats human timecodes", () => {
  assert.equal(parseTimecode("14:20"), 860);
  assert.equal(parseTimecode("1:02:03"), 3723);
  assert.equal(parseTimecode("90"), 90);
  assert.equal(parseTimecode(""), null);
  assert.equal(parseTimecode("later"), null);
  assert.equal(parseTimecode("1:aa"), null);

  assert.equal(formatTimecode(860), "14:20");
  assert.equal(formatTimecode(3723), "1:02:03");
  assert.equal(formatTimecode(5), "0:05");
  assert.equal(formatTimecode(null), "");
});

test("a clip becomes a real start and end in the player URL", () => {
  const clipped = detectVideoSource("https://www.youtube.com/watch?v=dQw4w9WgXcQ", {
    startSeconds: 860,
    endSeconds: 1690,
  });

  assert.equal(
    clipped.embedUrl,
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=860&end=1690",
  );
  assert.equal(clipped.watchUrl, "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=860");
  assert.equal(clipped.rangeLabel, "14:20\u201328:10");
  assert.equal(clipped.durationSeconds, 830);
});

test("a timestamp already in the pasted URL is honoured", () => {
  const fromQuery = detectVideoSource(
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m30s",
  );
  assert.equal(fromQuery.startSeconds, 90);
  assert.equal(
    fromQuery.embedUrl,
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=90",
  );

  const fromHash = detectVideoSource("https://vimeo.com/76979871#t=2m10s");
  assert.equal(fromHash.startSeconds, 130);
  assert.equal(fromHash.embedUrl, "https://player.vimeo.com/video/76979871#t=130s");
});

test("explicit clip fields win over the URL and invalid ranges are dropped", () => {
  const explicit = detectVideoSource(
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30",
    { startSeconds: 120 },
  );
  assert.equal(explicit.startSeconds, 120);

  const backwards = detectVideoSource("https://www.youtube.com/watch?v=dQw4w9WgXcQ", {
    startSeconds: 300,
    endSeconds: 300,
  });
  assert.equal(backwards.endSeconds, null);
  assert.equal(
    backwards.embedUrl,
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=300",
  );

  const endOnly = detectVideoSource("https://www.youtube.com/watch?v=dQw4w9WgXcQ", {
    endSeconds: 200,
  });
  assert.equal(endOnly.endSeconds, null);
  assert.equal(
    endOnly.embedUrl,
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
  );
});

test("a direct video file seeks with a media fragment", () => {
  const direct = detectVideoSource("https://cdn.example.com/lessons/intro.mp4", {
    startSeconds: 45,
  });

  assert.equal(direct.embedUrl, "https://cdn.example.com/lessons/intro.mp4#t=45");
});
