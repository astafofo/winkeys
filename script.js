(() => {
  const shortcuts = [
    ["System", "Lock your PC", ["Win", "L"], "Lock the current Windows session."],
    ["System", "Open Settings", ["Win", "I"], "Jump to the Windows Settings app."],
    ["System", "Open Quick Link menu", ["Win", "X"], "Open the power-user menu with system tools."],
    ["System", "Open clipboard history", ["Win", "V"], "Show clipboard history; enable it in Settings the first time."],
    ["System", "Open emoji and symbols", ["Win", "."], "Open the emoji, kaomoji, and symbols panel."],
    ["Windows", "Snap the current window", ["Win", "← / →"], "Move the active window to a side of the screen."],
    ["Windows", "Switch virtual desktops", ["Win", "Ctrl", "← / →"], "Move between virtual desktops."],
    ["Windows", "Create a virtual desktop", ["Win", "Ctrl", "D"], "Create and switch to a new virtual desktop."],
    ["Windows", "Open Task View", ["Win", "Tab"], "See open windows and virtual desktops."],
    ["Windows", "Capture a screen region", ["Win", "Shift", "S"], "Open the screen-snipping overlay."],
    ["Windows", "Open File Explorer", ["Win", "E"], "Open a new File Explorer window."],
    ["Windows", "Show or hide desktop", ["Win", "D"], "Minimize or restore open windows."],
    ["Editing", "Copy / paste", ["Ctrl", "C / V"], "Copy selected content or paste from the clipboard."],
    ["Editing", "Undo / redo", ["Ctrl", "Z / Y"], "Undo the last action or redo it in many apps."],
    ["Editing", "Select all", ["Ctrl", "A"], "Select all content in the current control or document."],
    ["Editing", "Find in current app", ["Ctrl", "F"], "Open search in most applications."],
    ["Editing", "Open Task Manager", ["Ctrl", "Shift", "Esc"], "Open Task Manager directly."],
    ["Editing", "Switch open apps", ["Alt", "Tab"], "Cycle through open windows."]
  ];
  const categories = ["All", ...new Set(shortcuts.map(item => item[0]))];
  const list = document.querySelector("#shortcut-list");
  const search = document.querySelector("#search");
  const categoryBar = document.querySelector("#categories");
  const favoritesToggle = document.querySelector("#favorites-toggle");
  const empty = document.querySelector("#empty");
  const count = document.querySelector("#result-count");
  let selectedCategory = "All";
  let favoritesOnly = false;
  const storageKey = "winkeys-favorites-v1";
  let favorites = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(stored)) favorites = new Set(stored.filter(Number.isInteger));
  } catch {
    favorites = new Set();
  }

  function renderCategories() {
    categoryBar.replaceChildren(...categories.map(category => {
      const button = document.createElement("button");
      button.className = `category${category === selectedCategory ? " active" : ""}`;
      button.type = "button";
      button.textContent = category;
      button.setAttribute("aria-pressed", String(category === selectedCategory));
      button.addEventListener("click", () => { selectedCategory = category; renderCategories(); render(); });
      return button;
    }));
  }

  function render() {
    const query = search.value.trim().toLocaleLowerCase();
    const matches = shortcuts.map((item, index) => ({ item, index })).filter(({ item, index }) => {
      const text = `${item[0]} ${item[1]} ${item[2].join(" ")} ${item[3]}`.toLocaleLowerCase();
      return (selectedCategory === "All" || item[0] === selectedCategory) &&
        (!favoritesOnly || favorites.has(index)) && text.includes(query);
    });
    list.replaceChildren(...matches.map(({ item, index }) => {
      const card = document.createElement("article");
      card.className = "shortcut";
      const description = document.createElement("div");
      const title = document.createElement("h2");
      title.textContent = item[1];
      const detail = document.createElement("p");
      detail.textContent = `${item[0]} · ${item[3]}`;
      description.append(title, detail);
      const keys = document.createElement("div");
      keys.className = "keys";
      item[2].forEach(key => { const element = document.createElement("kbd"); element.textContent = key; keys.append(element); });
      const favorite = document.createElement("button");
      favorite.className = "favorite";
      favorite.type = "button";
      favorite.textContent = favorites.has(index) ? "★" : "☆";
      favorite.setAttribute("aria-label", `${favorites.has(index) ? "Remove" : "Add"} ${item[1]} ${favorites.has(index) ? "from" : "to"} favorites`);
      favorite.setAttribute("aria-pressed", String(favorites.has(index)));
      favorite.addEventListener("click", () => {
        favorites.has(index) ? favorites.delete(index) : favorites.add(index);
        try {
          localStorage.setItem(storageKey, JSON.stringify([...favorites]));
          favoritesToggle.title = "";
        } catch {
          favoritesToggle.title = "Storage is unavailable; favorites will not persist after closing the page.";
        }
        render();
      });
      card.append(description, keys, favorite);
      return card;
    }));
    empty.hidden = matches.length > 0;
    count.textContent = `${matches.length} shortcut${matches.length === 1 ? "" : "s"}`;
  }

  search.addEventListener("input", render);
  favoritesToggle.addEventListener("click", () => {
    favoritesOnly = !favoritesOnly;
    favoritesToggle.setAttribute("aria-pressed", String(favoritesOnly));
    favoritesToggle.innerHTML = `${favoritesOnly ? "★" : "☆"} <span>Favorites</span>`;
    render();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      search.focus();
    }
  });
  renderCategories();
  render();
})();
