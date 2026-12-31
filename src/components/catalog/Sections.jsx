import { group } from "../../data/browse.js";
import { sections, bySection } from "../../data/sections.js";

// Все записи разом, разложенные по разделам. Без картинок, поэтому открывается мгновенно.
export function Sections({ rows, url }) {
  const found = new Map();
  for (const a of rows) {
    const name = group(a);
    if (!found.has(name)) found.set(name, []);
    found.get(name).push(a);
  }
  return (
    <div className="section-list">
      {[...found.keys()].sort(bySection).map((name) => (
        <details key={name} open={name !== "Расширения" || found.size === 1}>
          <summary>
            <h3>{name}</h3>
            <small>{found.get(name).length}</small>
            {sections[name] && <span>{sections[name]}</span>}
          </summary>
          <ul>
            {found.get(name).map((a) => (
              <li key={a.id}>
                <a data-card={a.id} href={url(a)} title={a.desc}>
                  <code>{a.n}</code>
                  <span>{a.desc}</span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
