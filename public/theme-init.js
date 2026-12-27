(function () {
  var meta = document.getElementById("theme-color-meta");
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme(e) {
    var dark = e.matches;
    document.documentElement.classList.toggle("dark", dark);
    if (meta) meta.setAttribute("content", dark ? "#121212" : "#fafafa");
  }
  applyTheme(mq);
  if (mq.addEventListener) mq.addEventListener("change", applyTheme);
})();
