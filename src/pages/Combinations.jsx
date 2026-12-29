import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { combinations } from "../data/combinations.js";
import { RecipeCard } from "../components/combinations/RecipeCard.jsx";
import { RecipeStudio } from "../components/combinations/RecipeStudio.jsx";

const categories = ["Все", ...new Set(combinations.map((r) => r.category))];
export function Combinations({ id }) {
  const [category, setCategory] = useState(
    history.state?.gallery?.category || "Все",
  );
  const [q, search] = useState(history.state?.gallery?.q || "");
  useEffect(() => {
    if (!id)
      history.replaceState({ ...history.state, gallery: { category, q } }, "");
  }, [category, q, id]);
  const recipe = combinations.find((r) => r.id === id);
  if (recipe) return <RecipeStudio recipe={recipe} />;
  const visible = combinations.filter(
    (r) =>
      (category === "Все" || category === r.category) &&
      [r.name, r.en, r.text, ...r.topics]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  return (
    <div className="page recipes">
      <h1>
        Примеры <em>CSS</em>
      </h1>
      <p className="lead">
        Выберите эффект, настройте его и скопируйте код или скачайте готовый
        HTML.
      </p>
      <div className="recipe-tools">
        <div className="recipe-filters">
          {categories.map((c) => (
            <button
              key={c}
              className={"chip " + (c === category ? "selected" : "")}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="control row">
          <Search />
          <input
            value={q}
            type="search"
            onChange={(e) => search(e.target.value)}
            placeholder="Найти по свойству"
            aria-label="Поиск комбинаций"
          />
        </label>
      </div>
      <div className="grid">
        {visible.map((r) => (
          <RecipeCard key={r.id} recipe={r} />
        ))}
      </div>
      {!visible.length && (
        <div className="more">
          <p>Подходящих комбинаций нет</p>
          <button
            className="btn"
            onClick={() => {
              search("");
              setCategory("Все");
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
    </div>
  );
}
