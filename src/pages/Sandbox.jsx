import { Playground } from "../components/editor/Playground.jsx";

export function Sandbox() {
  return (
    <div className="page">
      <h1>
        Песочница <em>CSS</em>
      </h1>
      <p className="lead">
        Изменяйте HTML и стили. Черновик автоматически сохраняется в браузере.
      </p>
      <Playground />
    </div>
  );
}
