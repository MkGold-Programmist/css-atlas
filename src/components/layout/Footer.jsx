export function Footer() {
  return (
    <footer>
      <div className="wrap bar">
        <a href="#/" className="brand">
          <img src="./logo.svg" width="24" alt="" />
          CSS Atlas
        </a>
        <a href="#/topics">Темы</a>
        <a href="#/birth">Рождение страницы</a>
        <a href="https://github.com/mdn/data">MDN Data</a>
        <a href="./mdn-license.txt">Лицензия</a>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Наверх
        </button>
      </div>
    </footer>
  );
}
