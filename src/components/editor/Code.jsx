import { useLayoutEffect, useRef } from "react";
import { basicSetup } from "@uiw/react-codemirror";
import { Annotation, EditorState } from "@codemirror/state";
import { indentWithTab } from "@codemirror/commands";
import { css } from "@codemirror/lang-css";
import { html as languageHTML } from "@codemirror/lang-html";
import { EditorView, keymap } from "@codemirror/view";
import { autocompletion } from "@codemirror/autocomplete";
import { linter, setDiagnostics } from "@codemirror/lint";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import {
  completionConfig,
  fitting,
  help,
  lintSource,
  numberAt,
  swatches,
  tabAccept,
  tabExpand,
} from "./assist.js";

// Цвета берутся из переменных темы, поэтому редактор меняется вместе с сайтом.
const colors = HighlightStyle.define([
  { tag: [t.tagName, t.angleBracket], color: "var(--code-tag)" },
  { tag: [t.propertyName, t.attributeName], color: "var(--code-key)" },
  { tag: [t.string, t.attributeValue, t.url], color: "var(--code-string)" },
  { tag: [t.number, t.unit, t.color], color: "var(--code-number)" },
  {
    tag: [t.className, t.labelName, t.constant(t.className)],
    color: "var(--code-name)",
  },
  {
    tag: [t.keyword, t.definitionKeyword, t.modifier, t.operatorKeyword],
    color: "var(--code-tag)",
  },
  { tag: [t.atom, t.function(t.variableName)], color: "var(--code-value)" },
  {
    tag: [t.comment, t.documentMeta],
    color: "var(--code-dim)",
    fontStyle: "italic",
  },
  {
    tag: [t.punctuation, t.separator, t.brace, t.paren],
    color: "var(--code-dim)",
  },
]);
const look = EditorView.theme({
  "&": { background: "var(--code-bg)", color: "var(--fg)" },
  ".cm-gutters": {
    background: "var(--code-bg)",
    color: "var(--code-dim)",
    border: "none",
  },
  ".cm-activeLine, .cm-activeLineGutter": { background: "var(--code-line)" },
  ".cm-cursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
    background: "var(--code-pick) !important",
  },
});
// Правка пришла от сайта (сброс, вставка блока), а не от клавиатуры.
const outside = Annotation.define();
export default function Code({
  text,
  change,
  isHTML = false,
  readOnly = false,
  other = "",
  height = "298px",
  onFit,
  onCursor,
  onView,
}) {
  const box = useRef(),
    view = useRef(),
    sent = useRef([]),
    live = useRef({});
  useLayoutEffect(() => {
    live.current = { other, change, onFit, onCursor };
  });
  useLayoutEffect(() => {
    const sibling = () => live.current.other || "";
    const extensions = [
      readOnly
        ? []
        : [isHTML ? tabExpand : tabAccept, keymap.of([indentWithTab])],
      basicSetup({
        foldGutter: false,
        autocompletion: false,
        syntaxHighlighting: false,
        highlightActiveLine: !readOnly,
        highlightActiveLineGutter: !readOnly,
      }),
      look,
      syntaxHighlighting(colors),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({
        "aria-label": isHTML ? "Код HTML" : "Код CSS",
      }),
      isHTML ? languageHTML() : css(),
      help(isHTML),
    ];
    if (readOnly) extensions.push(EditorState.readOnly.of(true));
    else
      extensions.push(
        autocompletion(completionConfig(isHTML, sibling)),
        linter(lintSource(isHTML), { delay: 500 }),
        isHTML ? [] : [swatches, fitting((v) => live.current.onFit?.(v))],
      );
    extensions.push(
      EditorView.updateListener.of((u) => {
        if (
          u.docChanged &&
          !u.transactions.some((tr) => tr.annotation(outside))
        ) {
          const value = u.state.doc.toString();
          sent.current.push(value);
          live.current.change?.(value);
        }
        if (u.selectionSet || u.docChanged || u.focusChanged) {
          const pos = u.state.selection.main.head,
            line = u.state.doc.lineAt(pos);
          live.current.onCursor?.({
            line: line.number,
            col: pos - line.from + 1,
            number: isHTML ? null : numberAt(u.state),
          });
        }
      }),
    );
    view.current = new EditorView({
      state: EditorState.create({ doc: text, extensions }),
      parent: box.current,
    });
    // Первая диагностика перестраивает редактор и закрывает подсказки. Делаем это заранее.
    if (!readOnly)
      view.current.dispatch(setDiagnostics(view.current.state, []));
    sent.current = [];
    onView?.(view.current);
    return () => view.current.destroy();
  }, [isHTML, readOnly]);
  useLayoutEffect(() => {
    // React может отстать на пару букв. Свои же прошлые значения обратно не вставляем.
    const at = sent.current.indexOf(text);
    if (at >= 0) {
      sent.current.splice(0, at + 1);
      return;
    }
    const { state } = view.current;
    if (text === state.doc.toString()) return;
    sent.current = [];
    view.current.dispatch({
      changes: { from: 0, to: state.doc.length, insert: text },
      annotations: outside.of(true),
    });
  }, [text]);
  return <div ref={box} className="code-box" style={{ height }} />;
}
