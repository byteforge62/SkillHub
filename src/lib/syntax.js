import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";

import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import java from "react-syntax-highlighter/dist/esm/languages/prism/java";
import c from "react-syntax-highlighter/dist/esm/languages/prism/c";
import cpp from "react-syntax-highlighter/dist/esm/languages/prism/cpp";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import sql from "react-syntax-highlighter/dist/esm/languages/prism/sql";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import php from "react-syntax-highlighter/dist/esm/languages/prism/php";
import go from "react-syntax-highlighter/dist/esm/languages/prism/go";
import rust from "react-syntax-highlighter/dist/esm/languages/prism/rust";

const languages = {
  javascript,
  typescript,
  jsx,
  tsx,
  python,
  java,
  c,
  cpp,
  markup,
  css,
  sql,
  json,
  bash,
  php,
  go,
  rust,
};

Object.entries(languages).forEach(([name, definition]) => {
  SyntaxHighlighter.registerLanguage(name, definition);
});

/* Aliases authors commonly type in a fence or the language picker. */
const aliases = {
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  ts: "typescript",
  py: "python",
  "c++": "cpp",
  html: "markup",
  xml: "markup",
  svg: "markup",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "json",
  yaml: "json",
  golang: "go",
  rs: "rust",
};

export const SUPPORTED_CODE_LANGUAGES = [
  "javascript",
  "typescript",
  "jsx",
  "tsx",
  "python",
  "java",
  "c",
  "cpp",
  "html",
  "css",
  "sql",
  "json",
  "bash",
  "php",
  "go",
  "rust",
];

export const normalizeCodeLanguage = (value) => {
  const key = String(value || "").trim().toLowerCase();
  const resolved = aliases[key] || key;
  return languages[resolved] ? resolved : "javascript";
};

export { SyntaxHighlighter };
export default SyntaxHighlighter;
