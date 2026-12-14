const toggle = document.getElementById("menu-toggle");
const menu = document.getElementById("nav-menu");

function closeMenu() {
  menu.classList.add("hidden");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");
}

if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("hidden") === false;

    toggle.setAttribute("aria-expanded", String(open));

    toggle.setAttribute(
      "aria-label",
      open ? "Close menu" : "Open menu",
    );
  });

  menu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      !menu.classList.contains("hidden")
    ) {
      closeMenu();
      toggle.focus();
    }
  });
}

if (window.lucide) {
  window.lucide.createIcons();
}
