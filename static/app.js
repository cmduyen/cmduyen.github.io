(function () {
  var dlg = document.getElementById("search-dialog");
  var inp = document.getElementById("search-input");
  var out = document.getElementById("search-results");
  var openBtn = document.getElementById("search-open");
  var idxUrl = (dlg && dlg.dataset.index) || "/search_index.vi.json";
  var idx = null, sel = -1;

  function load() {
    if (idx) return Promise.resolve(idx);
    return fetch(idxUrl)
      .then(function (r) { return r.json(); })
      .then(function (d) { idx = d; return d; })
      .catch(function () { idx = []; return []; });
  }

  function mark() {
    var links = out.querySelectorAll("a");
    links.forEach(function (a, i) { a.classList.toggle("active", i === sel); });
    if (links[sel]) links[sel].scrollIntoView({ block: "nearest" });
  }

  function render(q) {
    q = q.trim().toLowerCase();
    out.replaceChildren();
    sel = -1;
    if (!q || !idx) return;
    var hits = idx.filter(function (x) {
      return (x.title && x.title.toLowerCase().indexOf(q) !== -1) ||
             (x.description && x.description.toLowerCase().indexOf(q) !== -1);
    }).slice(0, 10);
    if (!hits.length) {
      var empty = document.createElement("li");
      empty.className = "search-empty";
      empty.textContent = "Không tìm thấy kết quả.";
      out.appendChild(empty);
      return;
    }
    hits.forEach(function (h) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = h.path || h.url;
      a.textContent = h.title;
      li.appendChild(a);
      out.appendChild(li);
    });
    sel = 0;
    mark();
  }

  function openSearch() {
    dlg.showModal();
    inp.value = "";
    out.replaceChildren();
    sel = -1;
    inp.focus();
    load();
  }

  if (openBtn && dlg && inp && out) {
    openBtn.addEventListener("click", openSearch);
    inp.addEventListener("input", function () { load().then(function () { render(inp.value); }); });
    inp.addEventListener("keydown", function (e) {
      var links = out.querySelectorAll("a");
      if (!links.length) return;
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % links.length; mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + links.length) % links.length; mark(); }
      else if (e.key === "Enter" && sel >= 0) { e.preventDefault(); location.href = links[sel].href; }
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    document.addEventListener("keydown", function (e) {
      if ((e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        if (!dlg.open) { e.preventDefault(); openSearch(); }
      }
    });
  }

  var path = location.pathname;
  document.querySelectorAll("header nav a").forEach(function (a) {
    var p = new URL(a.href).pathname;
    if (p !== "/" && path.indexOf(p) === 0) a.setAttribute("aria-current", "page");
  });

  var bar = document.getElementById("progress-bar");
  if (bar) {
    window.addEventListener("scroll", function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = h > 0 ? Math.min(100, (window.scrollY / h) * 100) + "%" : "0";
    }, { passive: true });
  }

  document.querySelectorAll("pre").forEach(function (pre) {
    var code = pre.querySelector("code");
    var lang = (code && (code.getAttribute("data-lang") || (code.className.match(/language-(\w+)/) || [])[1])) || "text";
    var wrap = document.createElement("div");
    wrap.className = "code-wrap";
    var head = document.createElement("div");
    head.className = "code-head";
    var label = document.createElement("span");
    label.className = "code-lang";
    label.textContent = lang;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.addEventListener("click", function () {
      navigator.clipboard.writeText((code ? code.innerText : pre.innerText).trim()).then(function () {
        btn.textContent = "✓ Đã chép";
        btn.classList.add("copied");
        setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("copied"); }, 1400);
      });
    });
    head.appendChild(label);
    head.appendChild(btn);
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(head);
    wrap.appendChild(pre);
  });
})();
