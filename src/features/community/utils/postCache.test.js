import assert from "node:assert/strict";
import test from "node:test";

import {
  applyCommentCreated,
  applyCommentDeleted,
  applyPostCreated,
  applyPostDeleted,
  applyPostLiked,
  applyPostUpdated,
  applyReplyCreated,
} from "./postCache.js";

const makePost = (overrides = {}) => ({
  _id: "post-1",
  content: "Hello",
  media: [],
  likes: [],
  comments: [],
  likeCount: 0,
  commentCount: 0,
  ...overrides,
});

const makeFeed = (overrides = {}) => ({
  page: 1,
  limit: 10,
  total: 2,
  count: 2,
  posts: [makePost(), makePost({ _id: "post-2" })],
  ...overrides,
});

test("prepends a new post on the first page only", () => {
  const created = makePost({ _id: "post-3" });
  const firstPage = applyPostCreated(makeFeed(), created);

  assert.equal(firstPage.posts[0]._id, "post-3");
  assert.equal(firstPage.total, 3);
  assert.equal(firstPage.count, 3);

  const secondPage = makeFeed({ page: 2 });
  assert.equal(applyPostCreated(secondPage, created), secondPage);
});

test("ignores duplicate posts and keeps the page limit", () => {
  const feed = makeFeed({ total: 1, posts: [makePost()] });

  assert.equal(applyPostCreated(feed, makePost()), feed);

  const full = makeFeed({
    posts: Array.from({ length: 10 }, (_, index) =>
      makePost({ _id: `post-${index}` }),
    ),
    total: 10,
  });
  const next = applyPostCreated(full, makePost({ _id: "post-new" }));

  assert.equal(next.posts.length, 10);
  assert.equal(next.posts[9]._id, "post-8");
});

test("removes a deleted post and decrements totals", () => {
  const next = applyPostDeleted(makeFeed(), { postId: "post-2" });

  assert.deepEqual(
    next.posts.map((post) => post._id),
    ["post-1"],
  );
  assert.equal(next.total, 1);

  const untouched = makeFeed();
  assert.equal(applyPostDeleted(untouched, { postId: "missing" }), untouched);
});

test("applies like events using the server counts", () => {
  const liked = applyPostLiked(makeFeed(), {
    postId: "post-1",
    likedBy: "user-1",
    liked: true,
    likeCount: 1,
  });

  assert.equal(liked.posts[0].likeCount, 1);
  assert.deepEqual(liked.posts[0].likes, ["user-1"]);

  const unliked = applyPostLiked(liked, {
    postId: "post-1",
    likedBy: "user-1",
    liked: false,
    likeCount: 0,
  });

  assert.equal(unliked.posts[0].likes.length, 0);
  assert.equal(unliked.posts[0].likeCount, 0);

  const untouched = makeFeed();
  assert.equal(
    applyPostLiked(untouched, { postId: "missing", likedBy: "user-1" }),
    untouched,
  );
});

test("reconciles likes the viewer already made from populated ids", () => {
  const feed = makeFeed({
    posts: [
      makePost({ likes: [{ _id: "user-1" }], likeCount: 1 }),
    ],
  });

  const next = applyPostLiked(feed, {
    postId: "post-1",
    likedBy: "user-1",
    liked: true,
    likeCount: 1,
  });

  assert.equal(next.posts[0].likes.length, 1);
});

test("appends a comment once and keeps the count in sync", () => {
  const comment = { _id: "comment-1", content: "Nice", userId: "user-2" };
  const next = applyCommentCreated(makeFeed(), {
    postId: "post-1",
    comment,
  });

  assert.equal(next.posts[0].comments.length, 1);
  assert.equal(next.posts[0].commentCount, 1);

  const duplicate = applyCommentCreated(next, { postId: "post-1", comment });
  assert.equal(duplicate, next);
});

test("appends a reply to the matching comment", () => {
  const feed = makeFeed({
    posts: [
      makePost({
        comments: [{ _id: "comment-1", content: "Base", replies: [] }],
        commentCount: 1,
      }),
    ],
  });
  const reply = { _id: "reply-1", content: "Answer" };

  const next = applyReplyCreated(feed, {
    postId: "post-1",
    commentId: "comment-1",
    reply,
  });

  assert.equal(next.posts[0].comments[0].replies.length, 1);
  assert.equal(
    applyReplyCreated(next, { postId: "post-1", commentId: "comment-1", reply }),
    next,
  );
});

test("removes a comment and updates the post content", () => {
  const feed = makeFeed({
    posts: [
      makePost({
        comments: [{ _id: "comment-1" }, { _id: "comment-2" }],
        commentCount: 2,
      }),
    ],
  });

  const withoutComment = applyCommentDeleted(feed, {
    postId: "post-1",
    commentId: "comment-1",
  });

  assert.deepEqual(
    withoutComment.posts[0].comments.map((comment) => comment._id),
    ["comment-2"],
  );
  assert.equal(withoutComment.posts[0].commentCount, 1);

  const edited = applyPostUpdated(feed, {
    postId: "post-1",
    content: "Edited",
    media: ["https://cdn.example.com/a.png"],
  });

  assert.equal(edited.posts[0].content, "Edited");
  assert.equal(edited.posts[0].media.length, 1);
});
