(() => {
  const storageKey = "menck_theme";
  const themes = new Set(["colorful", "light", "dark"]);
  const root = document.documentElement;
  let activeTheme = "colorful";

  try {
    const savedTheme = localStorage.getItem(storageKey);
    if (themes.has(savedTheme)) activeTheme = savedTheme;
  } catch {
    console.warn("Não foi possível acessar a preferência de tema.");
  }

  function applyTheme(theme, persist = false) {
    if (!themes.has(theme)) return;
    activeTheme = theme;
    root.dataset.theme = theme;
    document.querySelectorAll("[data-theme-select]").forEach((select) => {
      select.value = theme;
    });
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.content = theme === "dark" ? "#111820" : theme === "light" ? "#f1f4f7" : "#f28a36";
    }
    if (persist) {
      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        console.warn("Não foi possível salvar a preferência de tema.");
      }
    }
  }

  applyTheme(activeTheme);
  function bindThemeControls() {
    document.querySelectorAll("[data-theme-select]").forEach((select) => {
      select.value = activeTheme;
      select.addEventListener("change", () => applyTheme(select.value, true));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindThemeControls, { once: true });
  } else {
    bindThemeControls();
  }
})();
