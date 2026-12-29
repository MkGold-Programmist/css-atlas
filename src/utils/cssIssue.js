import { parser } from "@lezer/css";
export function cssIssue(text) {
  let error = "";
  parser.parse(text).iterate({
    enter(node) {
      if (error) return false;
      const part = text.slice(node.from, node.to);
      if (node.type.isError) error = "Проверьте скобки и разделители";
      if (
        node.name === "Declaration" &&
        node.node.parent?.parent?.name === "RuleSet"
      ) {
        const colon = part.indexOf(":");
        const key = part.slice(0, colon).trim();
        const value = part
          .slice(colon + 1)
          .replace(/!important\s*$/i, "")
          .trim();
        if (/^[a-z][\w-]*$/i.test(key) && !CSS.supports(key, value))
          error = "Проверьте " + part.slice(0, 70);
      }
      if (error)
        error += " · строка " + text.slice(0, node.from).split("\n").length;
    },
  });
  return error;
}
