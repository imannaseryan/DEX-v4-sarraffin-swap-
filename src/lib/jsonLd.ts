// JSON-LD serialization safe for inline <script type="application/ld+json">.
// Plain JSON.stringify does not escape "</script>", so a title or
// description containing that sequence would break out of the script
// block (stored XSS). Escaping <, > and & as unicode sequences keeps
// the JSON valid and inert in HTML.
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
