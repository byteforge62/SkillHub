/**
 * Pure cache updaters for a community feed page.
 *
 * Each helper returns a new feed object, or the original when nothing changed,
 * so TanStack Query can skip re-rendering untouched pages. Keeping these free
 * of React and of the socket makes them unit-testable.
 */

const sameId = (left, right) => String(left ?? "") === String(right ?? "");

const idOf = (value) => (value && typeof value === "object" ? value._id : value);

const withPosts = (feed, updater) => {
  if (!feed || !Array.isArray(feed.posts)) return feed;

  const posts = updater(feed.posts);

  if (posts === feed.posts) return feed;

  return { ...feed, posts, count: posts.length };
};

export const applyPostCreated = (feed, post) => {
  if (!feed || !post) return feed;
  // New posts only belong on the first page; older pages keep their window.
  if (feed.page !== 1) return feed;

  const posts = feed.posts || [];

  if (posts.some((item) => sameId(item._id, post._id))) return feed;

  const next = [post, ...posts].slice(0, feed.limit || 10);

  return {
    ...feed,
    posts: next,
    count: next.length,
    total: (feed.total || 0) + 1,
  };
};

export const applyPostDeleted = (feed, { postId } = {}) => {
  if (!feed) return feed;

  const posts = (feed.posts || []).filter((post) => !sameId(post._id, postId));

  if (posts.length === (feed.posts || []).length) return feed;

  return {
    ...feed,
    posts,
    count: posts.length,
    total: Math.max(0, (feed.total || 0) - 1),
  };
};

export const applyPostLiked = (feed, payload = {}) => {
  const { postId, likeCount, likedBy, liked } = payload;

  return withPosts(feed, (posts) => {
    let changed = false;

    const next = posts.map((post) => {
      if (!sameId(post._id, postId)) return post;

      changed = true;

      const likes = Array.isArray(post.likes) ? post.likes : [];
      const alreadyLiked = likes.some((id) => sameId(idOf(id), likedBy));

      let nextLikes = likes;

      if (liked === true && !alreadyLiked) nextLikes = [...likes, likedBy];
      if (liked === false && alreadyLiked) {
        nextLikes = likes.filter((id) => !sameId(idOf(id), likedBy));
      }

      return {
        ...post,
        likes: nextLikes,
        likeCount:
          typeof likeCount === "number" ? likeCount : nextLikes.length,
      };
    });

    return changed ? next : posts;
  });
};

export const applyPostUpdated = (feed, payload = {}) => {
  const { postId, content, media } = payload;

  return withPosts(feed, (posts) => {
    let changed = false;

    const next = posts.map((post) => {
      if (!sameId(post._id, postId)) return post;

      changed = true;

      return {
        ...post,
        content: content === undefined ? post.content : content,
        media: media === undefined ? post.media : media,
      };
    });

    return changed ? next : posts;
  });
};

export const applyCommentCreated = (feed, payload = {}) => {
  const { postId, comment } = payload;

  if (!comment) return feed;

  return withPosts(feed, (posts) => {
    let changed = false;

    const next = posts.map((post) => {
      if (!sameId(post._id, postId)) return post;

      const comments = Array.isArray(post.comments) ? post.comments : [];

      if (comments.some((item) => sameId(item._id, comment._id))) return post;

      changed = true;
      const nextComments = [...comments, comment];

      return {
        ...post,
        comments: nextComments,
        commentCount: nextComments.length,
      };
    });

    return changed ? next : posts;
  });
};

export const applyCommentDeleted = (feed, payload = {}) => {
  const { postId, commentId } = payload;

  return withPosts(feed, (posts) => {
    let changed = false;

    const next = posts.map((post) => {
      if (!sameId(post._id, postId)) return post;

      const comments = Array.isArray(post.comments) ? post.comments : [];
      const nextComments = comments.filter(
        (comment) => !sameId(comment._id, commentId),
      );

      if (nextComments.length === comments.length) return post;

      changed = true;

      return {
        ...post,
        comments: nextComments,
        commentCount: nextComments.length,
      };
    });

    return changed ? next : posts;
  });
};

export const applyReplyCreated = (feed, payload = {}) => {
  const { postId, commentId, reply } = payload;

  if (!reply) return feed;

  return withPosts(feed, (posts) => {
    let changed = false;

    const next = posts.map((post) => {
      if (!sameId(post._id, postId)) return post;

      const comments = Array.isArray(post.comments) ? post.comments : [];

      const nextComments = comments.map((comment) => {
        if (!sameId(comment._id, commentId)) return comment;

        const replies = Array.isArray(comment.replies) ? comment.replies : [];

        if (reply._id && replies.some((item) => sameId(item._id, reply._id))) {
          return comment;
        }

        changed = true;

        return { ...comment, replies: [...replies, reply] };
      });

      return changed ? { ...post, comments: nextComments } : post;
    });

    return changed ? next : posts;
  });
};
