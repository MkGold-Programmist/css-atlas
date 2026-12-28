import { useState } from "react";
import {
  RotateCcw,
  Download,
  SlidersHorizontal,
  BookOpen,
  CodeXml,
} from "lucide-react";
import { Preview } from "../editor/Preview.jsx";
import { Copy } from "../editor/Copy.jsx";
import { Playground } from "../editor/Playground.jsx";
import { useLocal } from "../../hooks/useLocal.js";
import { byName } from "../../data/catalog.js";
import { articleURL } from "../../utils/routes.js";
import {
  stageStyle,
  defaults,
  renderRecipe,
  downloadExample,
} from "../../utils/combinations.js";

export function RecipeStudio({ recipe }) {
  const [values, set] = useLocal("atlas-recipe-" + recipe.id, defaults(recipe));
  const [styled, apply] = useState(true);
  const [tab, select] = useState("css");
  const [width, resize] = useState(100);
  const [editing, edit] = useState(false);
  const result = renderRecipe(recipe, values);
  function update(next) {
    apply(true);
    set(next);
  }
  return (
    <div className="page studio">
      <div className="row">
        <a className="crumb" href="#/combinations">
          Комбинации
        </a>
        <span className="dim">/ {recipe.category}</span>
      </div>
      <h1>{recipe.name}</h1>
      <p className="lead">{recipe.text}</p>
      <div className="studio-layout">
        <section className="panel viewer">
          <div className="paneltop">
            <button
              className={styled ? "selected" : ""}
              onClick={() => apply(true)}
            >
              Результат
            </button>
            <button
              className={!styled ? "selected" : ""}
              onClick={() => apply(false)}
            >
              Без стилей
            </button>
            <span className="grow" />
            <button
              className="icon"
              title="Скачать пример HTML"
              aria-label="Скачать пример HTML"
              onClick={() => downloadExample(result, recipe.id)}
            >
              <Download />
            </button>
          </div>
          <div className="viewport">
            <div style={{ width: width + "%" }}>
              <Preview
                html={result.html}
                style={styled ? result.css : ""}
                baseStyle={stageStyle}
              />
            </div>
          </div>
          <label className="viewport-size">
            Ширина{" "}
            <input
              type="range"
              min={35}
              max={100}
              value={width}
              onChange={(e) => resize(Number(e.target.value))}
            />
            <output>{width}%</output>
          </label>
        </section>
        <aside className="panel settings">
          <div className="row">
            <SlidersHorizontal />
            <h3>Настройки</h3>
            <span className="grow" />
            <button
              className="icon"
              title="Сбросить настройки"
              aria-label="Сбросить настройки"
              onClick={() => {
                update(defaults(recipe));
                resize(100);
              }}
            >
              <RotateCcw />
            </button>
          </div>
          <label className="swatch">
            Цвет <span className="grow" />
            <code>{values.tone}</code>
            <input
              type="color"
              value={values.tone}
              onChange={(e) => update({ ...values, tone: e.target.value })}
            />
          </label>
          {Object.entries(recipe.controls).map(([id, c]) => (
            <label className="range-control" key={id}>
              <span>
                {c.label}
                <output>
                  {values[id]}
                  {c.unit}
                </output>
              </span>
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={values[id]}
                onChange={(e) =>
                  update({ ...values, [id]: Number(e.target.value) })
                }
              />
            </label>
          ))}
          <button className="btn primary" onClick={() => edit(!editing)}>
            <CodeXml />
            {editing ? "Показать код" : "Изменить код"}
          </button>
        </aside>
      </div>
      {editing ? (
        <>
          <p>
            Черновик сохраняется отдельно. Чтобы загрузить текущие настройки
            вместо черновика, нажмите «Сбросить» в редакторе.
          </p>
          <Playground
            storageKey={"recipe-" + recipe.id}
            initialCSS={result.css}
            initialHTML={result.html}
            baseStyle={stageStyle}
          />
        </>
      ) : (
        <div className="panel source">
          <div className="paneltop">
            {["css", "html"].map((k) => (
              <button
                key={k}
                onClick={() => select(k)}
                className={tab === k ? "selected" : ""}
              >
                {k.toUpperCase()}
              </button>
            ))}
            <span className="grow" />
            <Copy text={result[tab]} />
          </div>
          <pre>{result[tab]}</pre>
        </div>
      )}
      <h2>Как это работает</h2>
      <div className="row">
        {recipe.topics
          .map(byName)
          .filter(Boolean)
          .map((a) => (
            <a key={a.id} className="chip" href={articleURL(a)}>
              <BookOpen />
              {a.n}
            </a>
          ))}
      </div>
    </div>
  );
}
