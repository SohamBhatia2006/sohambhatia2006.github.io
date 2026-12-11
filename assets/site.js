(function () {
  const S = window.SITE;
  const enc = (p) => p.split("/").map(encodeURIComponent).join("/");
  const raw = (f) => `https://raw.githubusercontent.com/${S.GITHUB_USER}/${f.repo}/${S.BRANCH}/${enc(f.path)}`;
  const dl = (f) => `https://github.com/${S.GITHUB_USER}/${f.repo}/raw/${S.BRANCH}/${enc(f.path)}`;

  function urls(f) {
    const src = encodeURIComponent(raw(f));
    return /\.pdf$/i.test(f.path)
      ? { embed: `https://docs.google.com/viewer?url=${src}&embedded=true`, full: `https://docs.google.com/viewer?url=${src}` }
      : { embed: `https://view.officeapps.live.com/op/embed.aspx?src=${src}`, full: `https://view.officeapps.live.com/op/view.aspx?src=${src}` };
  }

  /* inline links: <a data-open="VZ:model"> */
  document.querySelectorAll("[data-open]").forEach((a) => {
    const [tkr, label] = a.dataset.open.split(":");
    const c = S.coverage.find((x) => x.ticker === tkr);
    if (!c || !c[label]) return;
    a.addEventListener("click", (e) => { e.preventDefault(); open(c, label, c[label]); });
  });

  /* viewer */
  const dlg = document.createElement("dialog");
  dlg.className = "viewer";
  dlg.innerHTML = `
    <div class="bar">
      <span class="title"></span>
      <span class="actions">
        <a data-full target="_blank" rel="noopener">new tab</a>
        <a data-dl>download</a>
        <button type="button" class="close">close</button>
      </span>
    </div>
    <div class="frame"><p class="loading">loading…</p><iframe title="viewer" allowfullscreen></iframe></div>`;
  document.body.appendChild(dlg);
  const frame = dlg.querySelector("iframe");
  const loading = dlg.querySelector(".loading");
  frame.addEventListener("load", () => { if (frame.src !== "about:blank") loading.hidden = true; });

  function open(c, label, f) {
    const u = urls(f);
    dlg.querySelector(".title").textContent = `${c.ticker} · ${c.company} · ${label === "model" ? "Model" : "Deck"}`;
    dlg.querySelector("[data-full]").href = u.full;
    dlg.querySelector("[data-dl]").href = dl(f);
    loading.hidden = false;
    frame.src = u.embed;
    dlg.showModal();
    document.documentElement.style.overflow = "hidden";
    history.replaceState(null, "", `#${c.ticker}-${label}`);
  }
  dlg.addEventListener("close", () => {
    frame.src = "about:blank";
    document.documentElement.style.overflow = "";
    history.replaceState(null, "", location.pathname);
  });
  dlg.querySelector(".close").addEventListener("click", () => dlg.close());

  /* deep links: #VZ-model, #VZ-deck */
  const m = location.hash.match(/^#(.+)-(model|deck)$/);
  if (m) {
    const c = S.coverage.find((x) => x.ticker === decodeURIComponent(m[1]));
    if (c && c[m[2]]) open(c, m[2], c[m[2]]);
  }
})();
