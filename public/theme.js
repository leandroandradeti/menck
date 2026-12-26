(() => {
  const storageKey = "storefront_theme";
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
      themeColor.content = getComputedStyle(root).getPropertyValue("--brand-primary").trim() || "#536f8d";
    }
    if (persist) {
      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        console.warn("Não foi possível salvar a preferência de tema.");
      }
    }
  }

  window.applyStoreProfile = (profile) => {
    const name = profile.name || "Sua loja";
    const tagline = profile.tagline || "Catálogo e atendimento";
    const store = {
      ...profile,
      name,
      tagline,
      locale: profile.locale || "pt-BR",
      currency: profile.currency || "BRL",
      timeZone: profile.timeZone || "UTC",
    };
    const root = document.documentElement;
    root.lang = store.locale;
    document.querySelectorAll("[data-store-name]").forEach((element) => {
      element.textContent = name;
    });
    document.querySelectorAll("[data-store-tagline]").forEach((element) => {
      element.textContent = tagline;
    });
    document.querySelectorAll("[data-store-description]").forEach((element) => {
      element.textContent = profile.description || "";
    });
    document.querySelectorAll("[data-store-mark]").forEach((element) => {
      element.replaceChildren();
      if (profile.logoPath) {
        const image = document.createElement("img");
        image.src = profile.logoPath;
        image.alt = "";
        element.append(image);
      } else {
        element.textContent = [...name.trim()][0]?.toLocaleUpperCase(store.locale) || "L";
      }
    });
    root.style.setProperty("--brand-primary", store.primaryColor || "#536f8d");
    root.style.setProperty("--brand-primary-dark", store.primaryDarkColor || "#3d5875");
    document.title = name;

    const contacts = store.contact || {};
    const contactValues = [
      ["[data-store-address]", contacts.address],
      ["[data-store-phone]", contacts.phone],
      ["[data-store-email]", contacts.email],
    ];
    let hasContact = false;
    for (const [selector, value] of contactValues) {
      const element = document.querySelector(selector);
      if (!element) continue;
      element.textContent = value || "";
      element.hidden = !value;
      hasContact ||= Boolean(value);
    }
    for (const [selector, value] of [["[data-store-website]", contacts.websiteUrl], ["[data-store-social]", contacts.socialUrl]]) {
      const element = document.querySelector(selector);
      if (!element) continue;
      try {
        const url = new URL(value);
        if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Unsupported URL scheme");
        element.href = url.href;
        element.textContent = url.hostname;
        element.hidden = false;
        hasContact = true;
      } catch {
        element.hidden = true;
      }
    }
    const contactPanel = document.querySelector("#storeContact");
    if (contactPanel) contactPanel.hidden = !hasContact;
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon && store.logoPath) favicon.href = store.logoPath;
    applyTheme(activeTheme);
    return store;
  };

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
