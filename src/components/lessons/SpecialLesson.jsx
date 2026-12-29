import { useLayoutEffect, useRef, useState } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";
import { Copy } from "../editor/Copy";

if (!customElements.get("atlas-card")) {
  customElements.define(
    "atlas-card",
    class extends HTMLElement {
      constructor() {
        super();
        this.states = this.attachInternals?.().states;
      }
    },
  );
}
function Shadow({ lesson, on }) {
  const ref = useRef(null);
  const { name: n, code } = lesson;
  const outside = n === "::part()" || n === ":state()";
  const slot = n === ":has-slotted" || n === "::slotted()";
  useLayoutEffect(() => {
    const card = ref.current;
    const root = card.shadowRoot || card.attachShadow({ mode: "open" });
    card.states?.delete("ready");
    if (on && n === ":state()") card.states?.add("ready");
    const style = document.createElement("style");
    style.textContent =
      ":host{display:grid;gap:12px;background:#fff;color:#382657;border-radius:16px;padding:22px;min-width:180px}slot{display:block}b{border-radius:8px;padding:6px}" +
      (!outside && (on || n !== ":host") ? code : "");
    const badge = document.createElement("b");
    badge.setAttribute("part", "badge");
    badge.textContent =
      n === ":state()" ? (on ? "Готово" : "Загрузка") : "Атлас";
    const content = document.createElement("slot");
    content.textContent = "Запасная подпись";
    root.replaceChildren(style, badge, content);
  }, [n, code, on, outside]);
  return (
    <div className={on ? "night" : "day"}>
      {outside && on && <style>{".special-scene " + code}</style>}
      <atlas-card ref={ref} class={on ? "featured" : ""}>
        {!slot ? "Озеро" : on ? <strong>Озеро</strong> : null}
      </atlas-card>
    </div>
  );
}
function TextSample({ n, on }) {
  const ref = useRef();
  const highlight =
    n === "::highlight()" && typeof Highlight !== "undefined" && CSS.highlights;
  useLayoutEffect(() => {
    if (!highlight || !on) return;
    const range = new Range();
    range.selectNodeContents(ref.current);
    const marker = new Highlight(range);
    CSS.highlights.set("find", marker);
    return () => {
      if (CSS.highlights.get("find") === marker) CSS.highlights.delete("find");
    };
  }, [on, highlight]);
  if (n === "::grammar-error")
    return (
      <div>
        На небе{" "}
        {on ? (
          <u style={{ textDecoration: "underline wavy blue" }}>сияют луна</u>
        ) : (
          "сияет луна"
        )}
        .
      </div>
    );
  if (n === "::spelling-error")
    return (
      <div>
        Откройте{" "}
        {on ? (
          <u style={{ textDecoration: "underline wavy red" }}>атллас</u>
        ) : (
          "атлас"
        )}
        .
      </div>
    );
  return (
    <div>
      За лесом{" "}
      <span ref={ref} style={{ background: on && !highlight ? "plum" : "" }}>
        озеро
      </span>
      .
    </div>
  );
}
function Control({ n, on }) {
  const fill = on ? "plum" : "#8271d1";
  if (
    /check|expand|value$|browse|clear|reveal|picker/.test(n) &&
    !n.includes("progress")
  ) {
    const file = n.endsWith("browse"),
      check = n.includes("check"),
      value = n === "::-ms-value",
      clear = n.endsWith("clear"),
      pass = n.endsWith("reveal");
    return (
      <div className="spec-field">
        <span style={{ color: value && on ? "purple" : "" }}>
          {file ? "lake.jpg" : pass ? "••••••" : clear ? "Атлас" : "Озеро"}
        </span>
        <b
          style={{
            background: on && !value && !clear && !pass ? "plum" : "#eee7ff",
            color: check && on ? "purple" : "#574c79",
            visibility: on && (clear || pass) ? "hidden" : "",
          }}
        >
          {file ? "Обзор" : check ? "✓" : clear ? "×" : pass ? "◉" : "▾"}
        </b>
        {on && n === "::picker()" && (
          <div style={{ background: "plum", padding: 8 }}>Озеро · Лес</div>
        )}
      </div>
    );
  }
  const progress = n.includes("progress-") || n === "::-ms-fill",
    ticks = n.includes("ticks");
  const track = n.endsWith("track"),
    thumb = n.endsWith("thumb"),
    upper = n.endsWith("upper"),
    back = n === "::-webkit-progress-bar";
  return (
    <div className="spec-meter">
      {ticks && (
        <div
          style={{ color: on && n.endsWith("before") ? "purple" : "#aba3c1" }}
        >
          ╷ ╷ ╷ ╷ ╷ ╷
        </div>
      )}
      {n.endsWith("tooltip") && !on && <b>60</b>}
      <div
        style={{
          background: on && (upper || track || back) ? "plum" : "#dad3ee",
        }}
      >
        <div
          style={{
            width: "60%",
            background: track
              ? "transparent"
              : thumb || ticks || upper || back
                ? "#8271d1"
                : fill,
          }}
        />
        {!progress && <i style={{ background: thumb ? fill : "#6852b8" }} />}
      </div>
      {ticks && (
        <div
          style={{ color: on && n.endsWith("after") ? "purple" : "#aba3c1" }}
        >
          ╵ ╵ ╵ ╵ ╵ ╵
        </div>
      )}
      {progress && <small>60 %</small>}
    </div>
  );
}
function Paint({ n, on, pick }) {
  let bg = on ? "plum" : "teal",
    color = "white",
    text = "Аа",
    opacity = 1;
  if (n === "alpha()") {
    bg = "rebeccapurple";
    opacity = on ? 0.5 : 1;
  }
  if (n === "param()") {
    color = on ? "purple" : "teal";
    bg = "white";
    text = "★";
  }
  if (n === "paint()") {
    bg = on
      ? "radial-gradient(plum 3px, transparent 4px) center / 18px 18px #4b3977"
      : "#4b3977";
    text = "";
  }
  if (n === "random-item()") {
    bg = on ? pick : "white";
    text = on ? pick : "?";
    color = "#291f43";
  }
  if (n === "image()") {
    bg = on ? "plum" : "linear-gradient(#8271ca, #ffc9bf 60%, teal 60%)";
    text = on ? "" : "☀";
  }
  if (n === "cross-fade()")
    return (
      <div className="spec-paint" style={{ background: "#3c326b" }}>
        <span style={{ opacity: on ? 0.3 : 1, color: "gold" }}>☀</span>
        <span style={{ opacity: on ? 0.7 : 0, color: "white" }}>☾</span>
      </div>
    );
  if (n === "element()")
    return (
      <div className="spec-paint">
        <span>✿</span>
        <span style={{ opacity: on ? 1 : 0 }}>✿</span>
      </div>
    );
  return (
    <div className="spec-paint" style={{ background: bg, color, opacity }}>
      {text}
    </div>
  );
}
function Scene({ lesson, on, pick, live }) {
  const { name: n, kind, before, after } = lesson;
  switch (kind) {
    case "shadow":
      return live ? (
        <Shadow lesson={lesson} on={on} />
      ) : (
        <div
          className="spec-field"
          style={{
            background: on
              ? n === ":host-context()"
                ? "#352459"
                : "plum"
              : "white",
            color: on && n === ":host-context()" ? "white" : "",
          }}
        >
          Атлас <b>{on ? after : before}</b>
        </div>
      );
    case "field":
      return (
        <div
          className="spec-field"
          style={{ borderColor: on ? "violet" : "#cfc4ef" }}
        >
          {on ? "Имя…" : "Анна"}
        </div>
      );
    case "text":
      return <TextSample n={n} on={on} />;
    case "control":
      return <Control n={n} on={on} />;
    case "paint":
      return <Paint n={n} on={on} pick={pick} />;
    case "frequency": {
      const k = n === "Hz",
        cycles = (k ? 2.2 : 1) * (on ? 2 : 1);
      return (
        <div style={{ width: "90%" }}>
          <svg viewBox="0 0 300 90" style={{ width: "100%", height: 95 }}>
            <path d="M0 45H300" stroke="#b5abdb" />
            <polyline
              stroke="#7448bf"
              strokeWidth="3"
              fill="none"
              points={Array.from(
                { length: 301 },
                (_, x) =>
                  x +
                  "," +
                  (45 - 34 * Math.sin((x / 300) * cycles * 2 * Math.PI)),
              ).join(" ")}
            />
          </svg>
          <small>
            {cycles.toLocaleString("ru-RU")} {cycles === 1 ? "цикл" : "цикла"}{" "}
            за {k ? 10 : 1} мс
          </small>
        </div>
      );
    }
    case "type":
      if (n === "@charset")
        return <div style={{ fontSize: 30 }}>{on ? "Мир" : "РњРёСЂ"}</div>;
      if (n === "@font-feature-values")
        return (
          <span
            style={{ font: on ? "italic 54px Georgia" : "bold 54px system-ui" }}
          >
            Ag Q
          </span>
        );
      return (
        <span
          style={{
            fontSize: 64,
            color: on
              ? n === "palette-mix()"
                ? "#9e5990"
                : "purple"
              : "#ec7688",
            textShadow:
              "5px 5px " +
              (on && n === "palette-mix()" ? "#487d93" : "#328bb4"),
          }}
        >
          Aa
        </span>
      );
    case "width":
      return (
        <div
          className="spec-field"
          style={{ width: on ? 184 : 120, minWidth: 0 }}
        >
          {on ? 184 : 120} px
        </div>
      );
    case "anchor":
      return (
        <div style={{ position: "relative", width: "100%" }}>
          <b
            style={{
              position: "absolute",
              left: on ? "93%" : "43%",
              top: "-1em",
              fontSize: 25,
            }}
          >
            ●
          </b>
          <span
            className="spec-tip"
            style={on ? { right: "8%" } : { left: "55%" }}
          >
            Метка
          </span>
        </div>
      );
    case "column":
      return (
        <table>
          <tbody>
            {["Атлас", "Карта"].map((t, i) => (
              <tr key={t}>
                <td>{t}</td>
                <td style={{ background: on ? "plum" : "" }}>
                  {i ? 120 : 390} ₽
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    case "target":
      return (
        <div
          className="spec-field"
          style={{ outline: on ? "3px solid plum" : "" }}
        >
          Берег <b id="lake">Озеро</b>
        </div>
      );
    case "link":
      return (
        <div style={{ fontWeight: 400 }}>
          <span style={{ fontWeight: on ? 800 : 400 }}>Руководство</span> ·{" "}
          <span style={{ fontWeight: on ? 400 : 800 }}>Задачи</span>
        </div>
      );
    case "timeline": {
      const index = Number(n === ":future" ? !on : on);
      return (
        <div>
          {["00:00  Вечер", "00:03  Озеро", "00:06  Звёзды"].map((v, i) => (
            <div
              key={v}
              style={{
                padding: 6,
                background: n === ":current" && i === index ? "plum" : "",
                opacity: n === ":past" && i < index ? 0.45 : 1,
                color: n === ":future" && i > index ? "#a59dbe" : "",
              }}
            >
              {v}
            </div>
          ))}
        </div>
      );
    }
    case "screen":
      return (
        <div
          className="spec-land"
          style={{
            width: on ? "100%" : "58%",
            backgroundColor: on ? "#221940" : "#8b70c9",
          }}
        >
          ☾
        </div>
      );
    case "dialog":
      return (
        <div
          className="spec-field"
          style={{ border: on ? "4px solid plum" : "2px solid #ddd" }}
        >
          Открыть атлас?
        </div>
      );
    case "media":
      return (
        <div
          className="spec-land"
          style={{ outline: on ? "4px solid plum" : "", position: "relative" }}
        >
          <span>{(on ? after : before) === "Пауза" ? "Ⅱ" : "▶"}</span>
          <small>{on ? after : before}</small>
          {n === ":picture-in-picture" && on && <b className="spec-pip">▶</b>}
        </div>
      );
    case "cue":
      return (
        <div
          className="spec-land"
          style={{ gap: 6, color: on && n === "::cue" ? "gold" : "white" }}
        >
          <div
            style={{ background: on && n === "::cue-region" ? "#231841" : "" }}
          >
            Вечер у озера
          </div>
          <div
            style={{
              background: on && n.startsWith("::cue-region") ? "#231841" : "",
            }}
          >
            Светит{" "}
            <span style={{ color: on && n === "::cue()" ? "gold" : "" }}>
              солнце
            </span>
          </div>
        </div>
      );
    case "scroll":
      return (
        <div className="spec-land">
          {on ? "Озеро" : "Горы"}
          <div
            style={{
              display: "flex",
              gap: 10,
              padding: 6,
              borderRadius: 12,
              background: on && n === "::scroll-marker-group" ? "plum" : "",
            }}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                style={{
                  color:
                    n === ":target-current" && i === Number(on)
                      ? "purple"
                      : "white",
                }}
              >
                {!on && n === "::scroll-marker" ? i + 1 : "●"}
              </span>
            ))}
          </div>
        </div>
      );
    case "page":
      return (
        <div className="spec-pages">
          {[0, 1].map((i) => (
            <div
              key={i}
              style={{
                padding: on && n === "@page" ? 17 : 8,
                ...(on && n === ":left" && !i
                  ? { paddingRight: 25 }
                  : on && n === ":right" && i
                    ? { paddingLeft: 25 }
                    : on && n === ":first" && !i
                      ? { paddingTop: 36 }
                      : {}),
              }}
            >
              <div />
            </div>
          ))}
        </div>
      );
    case "index":
      return (
        <div className="spec-field" style={{ gap: 4 }}>
          {on && n === "target-counters()" ? "2.3 " : ""}
          {n === "target-text()" ? (on ? "См. Озёра" : "См. …") : "Озёра"}
          {n === "leader()" && <span>{on ? "········" : "　"}</span>}
          {n === "leader()" || (on && n === "target-counter()") ? " 12" : ""}
        </div>
      );
    case "transition": {
      const active = n.startsWith(":active"),
        pair = n.includes("image-pair"),
        group = n.includes("group"),
        old = n.includes("-old"),
        fresh = n.includes("-new");
      return (
        <div
          style={{
            width: "100%",
            opacity: on && n === "::view-transition" ? 0.55 : 1,
          }}
        >
          <div
            style={{
              marginBottom: 12,
              color: active && on && n.endsWith("()") ? "purple" : "#42385b",
              opacity: on && n === ":active-view-transition" ? 0.35 : 1,
            }}
          >
            Главная · Альбом
          </div>
          <div
            className="spec-pair"
            style={{
              background: on && pair ? "plum" : "transparent",
              transform: group ? "translateX(" + (on ? 25 : -25) + "%)" : "",
              transitionDuration: group ? "1.6s" : ".3s",
            }}
          >
            <b
              style={{
                opacity: pair
                  ? 0.55
                  : fresh
                    ? on
                      ? 0
                      : 0.5
                    : old && on
                      ? 0
                      : n === "@view-transition" && on
                        ? 0
                        : 1,
              }}
            >
              Горы
            </b>
            <b
              style={{
                opacity: pair
                  ? 0.45
                  : fresh
                    ? on
                      ? 1
                      : 0.5
                    : (old && on) || (n === "@view-transition" && on)
                      ? 1
                      : 0,
              }}
            >
              Озеро
            </b>
          </div>
        </div>
      );
    }
  }
}

function NativeDialog() {
  const ref = useRef();
  return (
    <>
      <button className="chip" onClick={() => ref.current.showModal()}>
        Открыть настоящее окно
      </button>
      <dialog className="spec-dialog" ref={ref}>
        <p>
          Сейчас диалог открыт через showModal(). Попробуйте перейти к элементам
          за его пределами.
        </p>
        <button className="btn" onClick={() => ref.current.close()}>
          Закрыть
        </button>
      </dialog>
    </>
  );
}
export function SpecialLesson({ lesson }) {
  const [on, set] = useState(false),
    [pick, choose] = useState("plum"),
    [problem, warn] = useState("");
  const { name: n, kind, help, code, before, after, detail } = lesson;
  const live =
    kind === "shadow" &&
    CSS.supports(
      "selector(" +
        n.replace(
          "()",
          n === ":state()"
            ? "(ready)"
            : n === "::part()"
              ? "(badge)"
              : n === "::slotted()"
                ? "(strong)"
                : "(.featured)",
        ) +
        ")",
    ) &&
    (n !== ":state()" ||
      (!!window.ElementInternals?.prototype &&
        "states" in ElementInternals.prototype));
  const real =
    live ||
    (n === "::highlight()" &&
      typeof Highlight !== "undefined" &&
      CSS.highlights);
  const random = n === "random-item()";
  const full = useRef();
  useLayoutEffect(() => {
    if (n !== ":fullscreen") return;
    const sync = () => set(document.fullscreenElement === full.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [n]);
  function apply(next) {
    if (random && next)
      choose(["plum", "coral", "gold"][Math.floor(Math.random() * 3)]);
    set(next);
  }
  return (
    <section className="panel special-lesson">
      <div className="special-demo">
        <div className="row">
          <FlaskConical />
          <strong>
            {real
              ? "Демонстрация в браузере"
              : kind === "frequency"
                ? "График частоты"
                : "Интерактивная схема"}
          </strong>
        </div>
        <div
          className="special-scene"
          ref={full}
          role="img"
          aria-label={help + " " + (on ? after : before)}
        >
          <Scene lesson={lesson} live={live} on={on} pick={pick} />
        </div>
        <div
          className="row spec-switch"
          role="group"
          aria-label="Сравнить состояния"
        >
          {[before, after].map((v, i) => (
            <button
              className="chip"
              key={v}
              aria-pressed={on === !!i}
              onClick={() => apply(!!i)}
            >
              {random && i ? <RotateCcw /> : null}
              {v}
            </button>
          ))}
        </div>
        <small className="spec-status" role="status">
          {on ? (random ? "Выбран цвет " + pick : after) : before}
        </small>
        {n === ":modal" && window.HTMLDialogElement?.prototype.showModal && (
          <NativeDialog />
        )}
        {n === ":fullscreen" && document.fullscreenEnabled && (
          <button
            className="chip"
            onClick={async () => {
              try {
                set(true);
                await full.current.requestFullscreen();
              } catch {
                warn("Полноэкранный режим недоступен. Используйте схему.");
              }
            }}
          >
            Открыть на весь экран
          </button>
        )}
        {problem && <p>{problem}</p>}
      </div>
      <div className="special-source">
        <div className="row">
          <strong>
            {kind === "frequency" ? "Перевод единиц" : "Пример CSS"}
          </strong>
          <span className="grow" />
          <Copy text={code} />
        </div>
        <pre>{code}</pre>
        {detail && <p>{detail}</p>}
        {!real && kind !== "frequency" && (
          <small>
            Схема иллюстрирует действие правила. Поддержка самого CSS зависит от
            браузера и условий примера.
          </small>
        )}
      </div>
    </section>
  );
}
