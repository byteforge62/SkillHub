export const initialsOf = (name, email) =>
  (name || email || "User")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default initialsOf;
