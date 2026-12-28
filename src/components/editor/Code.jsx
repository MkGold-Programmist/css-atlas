import { useApp } from "../../context/AppContext.js";
import CodeMirror from "@uiw/react-codemirror";
import { css } from "@codemirror/lang-css";
import { html as languageHTML } from "@codemirror/lang-html";
import { EditorView } from "@codemirror/view";
const extensions = [
  [css(), EditorView.lineWrapping],
  [languageHTML(), EditorView.lineWrapping],
];
export default function Code({
  text,
  change,
  isHTML = false,
  readOnly = false,
}) {
  const { light } = useApp();
  return (
    <CodeMirror
      value={text}
      height="298px"
      theme={light ? "light" : "dark"}
      readOnly={readOnly}
      extensions={extensions[+isHTML]}
      basicSetup={{
        foldGutter: false,
        autocompletion: !readOnly,
        highlightActiveLine: !readOnly,
      }}
      onChange={change}
      aria-label={isHTML ? "HTML" : "CSS"}
    />
  );
}
