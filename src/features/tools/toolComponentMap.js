import { Base64Tool } from "./tools/base64/Base64Tool";
import { JsonFormatter } from "./tools/json/JsonFormatter";
import { JwtDecoder } from "./tools/jwt/JwtDecoder";
import { MarkdownPreviewer } from "./tools/markdown/MarkdownPreviewer";
import { RegexTester } from "./tools/regex/RegexTester";
import { UrlEncoder } from "./tools/url/UrlEncoder";
import { UuidGenerator } from "./tools/uuid/UuidGenerator";

export const toolComponents = {
  "json-formatter": JsonFormatter,
  "jwt-decoder": JwtDecoder,
  base64: Base64Tool,
  "url-encoder": UrlEncoder,
  "uuid-generator": UuidGenerator,
  "regex-tester": RegexTester,
  "markdown-preview": MarkdownPreviewer,
};

export default toolComponents;
