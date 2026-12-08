import assert from "node:assert/strict";
import test from "node:test";
import { buildYouTubeSp, youtubeSearchUrl } from "./youtubeSearchUrl.js";

const hex = (sp) => Buffer.from(sp || "", "base64").toString("hex");

test("encodes the duration filter into YouTube's sp parameter", () => {
  // 0x12 0x02 0x18 <1|2|3>: filters message carrying the duration field.
  assert.equal(hex(buildYouTubeSp({ duration: "short" })), "12021801");
  assert.equal(hex(buildYouTubeSp({ duration: "medium" })), "12021802");
  assert.equal(hex(buildYouTubeSp({ duration: "long" })), "12021803");
});

test("encodes the quality filter into YouTube's sp parameter", () => {
  assert.equal(hex(buildYouTubeSp({ quality: "hd" })), "12027001");
  assert.equal(hex(buildYouTubeSp({ quality: "popular" })), "0803");
});

test("omits sp when no filter is active", () => {
  assert.equal(buildYouTubeSp({}), "");
  assert.equal(buildYouTubeSp({ duration: "any", quality: "any" }), "");
  assert.equal(
    youtubeSearchUrl("queries role testing", { duration: "any", quality: "any" }),
    "https://www.youtube.com/results?search_query=queries+role+testing",
  );
});

test("combines duration and quality filters in one sp value", () => {
  assert.equal(hex(buildYouTubeSp({ duration: "long", quality: "hd" })), "120418037001");
  assert.equal(
    hex(buildYouTubeSp({ duration: "medium", quality: "popular" })),
    "080312021802",
  );
});

test("builds a results URL that keeps the query and the filter", () => {
  const url = youtubeSearchUrl("queries by role testing javascript", {
    duration: "long",
    quality: "popular",
  });
  const params = new URL(url).searchParams;

  assert.equal(params.get("search_query"), "queries by role testing javascript");
  assert.equal(hex(params.get("sp")), "080312021803");
});
