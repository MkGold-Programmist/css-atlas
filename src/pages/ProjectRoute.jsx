import { projectById } from "../data/projects.js";
import { Project } from "./Project.jsx";
export function ProjectRoute({ id }) {
  const p = projectById(id);
  if (p) return <Project p={p} />;
  return (
    <div className="page">
      <h1>Страница не найдена</h1>
      <a className="btn" href="#/learn">
        К карте
      </a>
    </div>
  );
}
