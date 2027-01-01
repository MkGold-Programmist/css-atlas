import { ArrowLeft, ArrowRight, IndentIncrease, Undo2 } from "lucide-react";
const signs = {
  html: ["<", ">", "/", "=", '"', "-", "!", "."],
  css: ["{", "}", ":", ";", "-", "#", ".", "(", ")", "%"],
};
// Знаки, до которых на телефоне три касания. Нажатие не закрывает клавиатуру.
export function Keys({ kind, view }) {
  const keep = (e) => e.preventDefault();
  const put = (text) => {
    const v = view();
    if (!v) return;
    v.dispatch(v.state.replaceSelection(text), {
      scrollIntoView: true,
      userEvent: "input.type",
    });
    v.focus();
  };
  const step = (by) => {
    const v = view();
    if (!v) return;
    const at = v.state.selection.main.head + by;
    v.dispatch({
      selection: { anchor: Math.max(0, Math.min(v.state.doc.length, at)) },
      scrollIntoView: true,
    });
    v.focus();
  };
  const undo = () => {
    const v = view();
    if (v)
      import("@codemirror/commands").then((m) => {
        m.undo(v);
        v.focus();
      });
  };
  return (
    <div
      className="code-keys"
      role="toolbar"
      aria-label="Знаки для кода"
      onPointerDown={keep}
      onMouseDown={keep}
    >
      <button type="button" aria-label="Отступ" onClick={() => put("  ")}>
        <IndentIncrease />
      </button>
      {signs[kind].map((c) => (
        <button type="button" key={c} onClick={() => put(c)}>
          {c}
        </button>
      ))}
      <button type="button" aria-label="Влево" onClick={() => step(-1)}>
        <ArrowLeft />
      </button>
      <button type="button" aria-label="Вправо" onClick={() => step(1)}>
        <ArrowRight />
      </button>
      <button type="button" aria-label="Отменить" onClick={undo}>
        <Undo2 />
      </button>
    </div>
  );
}
