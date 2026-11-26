export const CONTENT_BLOCK_TYPES = ["text", "code", "image", "video", "callout"];

export const isContentBlock = (type) => CONTENT_BLOCK_TYPES.includes(type);

export const getSafeExternalUrl = (value) => {
  if (typeof value !== "string") return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? value
      : null;
  } catch {
    return null;
  }
};
