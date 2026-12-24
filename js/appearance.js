// Read before the stylesheet so page changes keep the chosen palette.
const appearance = (() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-reduced-motion: reduce)");
  const key = "wowClassicHub.appearance";
  let light = false;
  let paused = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    light = saved?.light === true;
    paused = saved?.paused === true;
  } catch { /* Use the default palette when storage is unavailable. */ }

  function sync() {
    root.classList.toggle("day", light);
    root.classList.toggle("still", paused || system.matches);
    const theme = document.querySelector(".light-switch");
    if (!theme) return;
    theme.hidden = false;
    theme.title = light ? "Koyu temaya geç" : "Açık temaya geç";
    theme.setAttribute("aria-label", theme.title);
    document.querySelectorAll("[data-motion]").forEach(button => {
      button.hidden = system.matches;
      const en = button.closest('.atlas[lang="en"]');
      const start = en ? "Resume motion" : "Hareketi başlat";
      const stop = en ? "Pause motion" : "Hareketi durdur";
      button.title = paused ? start : stop;
      button.setAttribute("aria-label", button.title);
      button.textContent = button.classList.contains("pause-air") ? (paused ? "▶" : "Ⅱ") : button.title;
    });
  }
  sync();
  system.addEventListener("change", sync);
  document.addEventListener("DOMContentLoaded", sync);
  document.addEventListener("click", event => {
    if (event.target.closest(".light-switch")) light = !light;
    else if (event.target.closest("[data-motion]")) paused = !paused;
    else return;
    sync();
    try { localStorage.setItem(key, JSON.stringify({ light, paused })); }
    catch { /* The preference is still applied to the current page. */ }
  });
  return { sync, canMove: () => !paused && !system.matches };
})();
