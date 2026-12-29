import { useRef, useEffect, useState } from "react";
import { Preview } from "../editor/Preview.jsx";
import { stageStyle, renderRecipe } from "../../utils/combinations.js";
export function RecipeCard({ recipe }) {
  const ref = useRef();
  const [visible, show] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          show(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const { html, css } = renderRecipe(recipe);
  return (
    <a
      ref={ref}
      data-card={recipe.id}
      className="recipe-card panel"
      href={"#/combinations/" + recipe.id}
    >
      <div className="recipe-drawing" inert={true}>
        {visible && (
          <Preview
            html={html}
            style={
              css +
              "\n*,*::before,*::after{animation:none!important;transition:none!important}"
            }
            baseStyle={stageStyle}
            title={recipe.name}
          />
        )}
      </div>
      <div className="recipe-caption">
        <small>{recipe.category}</small>
        <h3>{recipe.name}</h3>
        <p>{recipe.topics.slice(0, 2).join(" + ")}</p>
      </div>
    </a>
  );
}
