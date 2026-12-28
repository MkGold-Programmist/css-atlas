import { Preview } from "../editor/Preview.jsx";
import { stageStyle, renderRecipe } from "../../utils/combinations.js";
export function RecipeCard({ recipe }) {
  const { html, css } = renderRecipe(recipe);
  return (
    <a className="recipe-card panel" href={"#/combinations/" + recipe.id}>
      <div className="recipe-drawing" inert={true}>
        <Preview
          html={html}
          style={css}
          baseStyle={stageStyle}
          title={recipe.name}
        />
      </div>
      <div className="recipe-caption">
        <small>{recipe.category}</small>
        <h3>{recipe.name}</h3>
        <p>{recipe.topics.slice(0, 2).join(" + ")}</p>
      </div>
    </a>
  );
}
