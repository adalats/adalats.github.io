(function () {
  var nav = document.querySelector(".site-nav");
  var toggle = document.getElementById("nav-toggle");

  if (nav) {
    var current = window.location.pathname.split("/").pop();
    if (!current) {
      current = "index.html";
    }

    var links = nav.querySelectorAll("a");
    for (var i = 0; i < links.length; i += 1) {
      if (links[i].getAttribute("href") === current) {
        links[i].setAttribute("aria-current", "page");
      }
    }
  }

  if (!toggle) {
    return;
  }

  function syncMenu() {
    toggle.setAttribute("aria-expanded", toggle.checked ? "true" : "false");
  }

  syncMenu();
  toggle.addEventListener("change", syncMenu);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && toggle.checked) {
      toggle.checked = false;
      syncMenu();
    }
  });
})();
