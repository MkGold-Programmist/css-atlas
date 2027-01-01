import { useLayoutEffect, useRef, useState } from "react";
import { cssIssue } from "../../utils/cssIssue";
import { resolveAssets } from "../../utils/assets.js";
import { calm } from "../../utils/motion.js";
import { useApp } from "../../context/AppContext.js";

// The shell is constant. Editable HTML and CSS never enter its source.
const policy =
  "default-src 'none';style-src 'unsafe-inline';img-src data: 'self';media-src data:;font-src 'self';base-uri 'none';form-action 'none'";
function shell() {
  const nonce = crypto.getRandomValues(new Uint32Array(4)).join("");
  return `<!doctype html><html lang="ru"><meta http-equiv="Content-Security-Policy" content="${policy};script-src 'nonce-${nonce}'"><style></style><style></style><body><script nonce="${nonce}">
 const [base,css]=document.querySelectorAll('style');
 let last,paused=false,timer;
 // Ссылки и формы остаются внутри примера. Вместо перехода показываем, что произошло бы.
 function say(text){
 let box=document.getElementById('atlas-say');
 if(!box){box=document.createElement('div');box.id='atlas-say';box.style.cssText='all:initial;position:fixed;z-index:2147483647;left:50%;bottom:12px;translate:-50% 0;max-width:90%;background:#241946;color:#fff;font:14px/1.4 Arial;padding:9px 14px;border-radius:10px';document.documentElement.append(box)}
 box.textContent=text;clearTimeout(timer);timer=setTimeout(()=>box.remove(),2600);
 }
 addEventListener('click',event=>{
 const link=event.target.closest?.('a[href],area[href]');
 if(!link||event.defaultPrevented)return;
 event.preventDefault();
 const href=link.getAttribute('href');
 if(href==='#'||href==='#top')return scrollTo({top:0,behavior:'smooth'});
 const goal=href[0]==='#'&&document.getElementById(decodeURIComponent(href.slice(1)));
 goal?goal.scrollIntoView({behavior:'smooth'}):say('Переход: '+href);
 });
 addEventListener('submit',event=>{
 if((event.submitter?.formMethod||event.target.method)==='dialog')return;
 event.preventDefault();
 const sent=[...new FormData(event.target)].map(([k,v])=>k+' = '+(typeof v==='string'?v||'пусто':v.name||'файл не выбран'));
 say(sent.length?'Отправлено: '+sent.join(', '):'Форма пустая: добавьте полям атрибут name');
 });
 // Режим «найти код»: рамка следует за указателем, нажатие сообщает место тега в исходнике.
 let picking=false,port,frame;
 const spot=event=>event.target.closest?.('[data-atlas-at]');
 function outline(el){
 if(!frame){frame=document.createElement('div');frame.style.cssText='all:initial;position:fixed;z-index:2147483646;pointer-events:none;border:2px solid #ff4f87;border-radius:4px;background:#ff4f8722;transition:all .12s'}
 if(!el||!picking)return frame.remove();
 const r=el.getBoundingClientRect();
 Object.assign(frame.style,{left:r.left-3+'px',top:r.top-3+'px',width:r.width+2+'px',height:r.height+2+'px'});
 document.documentElement.append(frame);
 }
 addEventListener('pointerover',event=>picking&&outline(spot(event)));
 addEventListener('click',event=>{
 if(!picking)return;
 event.preventDefault();event.stopImmediatePropagation();
 const el=spot(event);
 if(el)port.postMessage({at:Number(el.dataset.atlasAt)});
 },true);
 addEventListener('message',event=>{
 if(event.source!==parent||!event.ports[0])return;
 port=event.ports[0];
 port.onmessage=({data})=>{
 picking=!!data.picking;
 document.documentElement.style.cursor=picking?'crosshair':'';
 if(!picking)outline();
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
// Двигаем только верхний из сместившихся: дети едут вместе с ним.
function glideFrom(places) {
  const moved = new Set();
  const list = places.map(([el, old]) => [el, old, el.getBoundingClientRect()]);
  for (const [el, old, now] of list) {
    const dx = old.left - now.left,
      dy = old.top - now.top;
    if (!now.width || !old.width || Math.abs(dx) + Math.abs(dy) < 2) continue;
    let up = el.parentElement;
    while (up && !moved.has(up)) up = up.parentElement;
    if (up || getComputedStyle(el).transform !== "none") continue;
    moved.add(el);
    el.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
      { duration: 420, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
  }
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
  picking = false,
  onPick,
  glide = false,
}) {
  const { light } = useApp();
  const [source] = useState(() => (inspectLesson ? emptyDoc : shell()));
  const frame = useRef(),
    port = useRef(),
    last = useRef(),
    inspect = useRef(),
    cleanup = useRef(),
    picked = useRef();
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
    const places =
      glide && doc.body.dataset.source === html && !calm()
        ? [...doc.body.querySelectorAll("*")]
            .slice(0, 40)
            .map((el) => [el, el.getBoundingClientRect()])
        : [];
    if (doc.body.dataset.source !== html) {
      doc.body.innerHTML = html;
      doc.body.dataset.source = html;
    }
    if (base.textContent !== baseStyle) base.textContent = baseStyle;
    css.textContent = style;
    cleanup.current = inspect.current(doc);
    // Измерения уже сняты. Теперь доводим блоки до новых мест, чтобы глаз успел за ними.
    glideFrom(places);
  }
  useLayoutEffect(() => {
    picked.current = onPick;
    inspect.current = inspectLesson;
  });
  useLayoutEffect(() => {
    if (error) return;
    last.current = {
      html: resolveAssets(html),
      style: resolveAssets(style),
      baseStyle,
      paused,
      restart,
      picking,
    };
    const id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [html, style, baseStyle, error, paused, restart, picking]);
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
      port.current.onmessage = ({ data }) =>
        Number.isInteger(data?.at) && picked.current?.(data.at);
      frame.current.contentWindow.postMessage("connect", "*", [channel.port2]);
    }
    update();
  }
  return (
    <>
      <iframe
        ref={frame}
        sandbox={
          inspectLesson ? "allow-same-origin" : "allow-scripts allow-forms"
        }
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
