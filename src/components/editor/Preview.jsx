import { useLayoutEffect, useRef, useState } from "react";
import { cssIssue } from "../../utils/cssIssue";
import { useApp } from "../../context/AppContext.js";

// The shell is constant. Editable HTML and CSS never enter its source.
const policy =
  "default-src 'none';style-src 'unsafe-inline';img-src data: 'self';font-src 'self';base-uri 'none';form-action 'none'";
function shell() {
  const nonce = crypto.getRandomValues(new Uint32Array(4)).join("");
  return `<!doctype html><html lang="ru"><meta http-equiv="Content-Security-Policy" content="${policy};script-src 'nonce-${nonce}'"><style></style><style></style><body><script nonce="${nonce}">
 const [base,css]=document.querySelectorAll('style');
 let last,paused=false;
 addEventListener('message',event=>{
 if(event.source!==parent||!event.ports[0])return;
 event.ports[0].onmessage=({data})=>{
 if(last!==data.html){
 const template=document.createElement('template');
 template.innerHTML=data.html;
 template.content.querySelectorAll('meta,base,script,iframe,object,embed,link').forEach(el=>el.remove());
 document.body.replaceChildren(template.content);
 last=data.html;
 }
 if(base.textContent!==data.baseStyle)base.textContent=data.baseStyle;
 if(css.textContent!==data.style)css.textContent=data.style;
 if(data.restart!==undefined&&data.restart!==window.lastRestart){
 window.lastRestart=data.restart;
 document.getAnimations().forEach(a=>a.currentTime=0);
 }
 if(data.paused||paused)document.getAnimations().forEach(a=>data.paused?a.pause():a.play());
 paused=data.paused;
 };
 },{once:true});
 </script></body></html>`;
}
const emptyDoc = `<!doctype html><html lang="ru"><meta http-equiv="Content-Security-Policy" content="${policy}"><style></style><style></style><body></body></html>`;
export function Preview({
  html,
  style,
  baseStyle = "",
  title = "Результат",
  inspectLesson,
  validate = false,
  paused = false,
  restart,
}) {
  const { light } = useApp();
  const [source] = useState(() => (inspectLesson ? emptyDoc : shell()));
  const frame = useRef(),
    port = useRef(),
    last = useRef(),
    inspect = useRef(),
    cleanup = useRef();
  const error = validate && (cssIssue(style) || cssIssue(baseStyle));
  function update() {
    if (!last.current) return;
    if (!inspectLesson) {
      port.current?.postMessage(last.current);
      return;
    }
    const doc = frame.current.contentDocument;
    const [base, css] = doc.querySelectorAll("style");
    if (!css) return;
    cleanup.current?.();
    if (doc.body.dataset.source !== html) {
      doc.body.innerHTML = html;
      doc.body.dataset.source = html;
    }
    if (base.textContent !== baseStyle) base.textContent = baseStyle;
    css.textContent = style;
    cleanup.current = inspect.current(doc);
  }
  useLayoutEffect(() => {
    inspect.current = inspectLesson;
  });
  useLayoutEffect(() => {
    if (error) return;
    last.current = { html, style, baseStyle, paused, restart };
    const id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [html, style, baseStyle, error, paused, restart]);
  useLayoutEffect(
    () => () => {
      port.current?.close();
      cleanup.current?.();
    },
    [],
  );
  function ready() {
    if (!inspectLesson) {
      port.current?.close();
      const channel = new MessageChannel();
      port.current = channel.port1;
      frame.current.contentWindow.postMessage("connect", "*", [channel.port2]);
    }
    update();
  }
  return (
    <>
      <iframe
        ref={frame}
        sandbox={inspectLesson ? "allow-same-origin" : "allow-scripts"}
        onLoad={ready}
        title={title}
        srcDoc={source}
        className={light ? "day" : ""}
      />
      {error && (
        <div className="css-error" role="status">
          {error}.{" "}
          {last.current
            ? "Показан последний корректный результат."
            : "Исправьте код для просмотра."}
        </div>
      )}
    </>
  );
}
