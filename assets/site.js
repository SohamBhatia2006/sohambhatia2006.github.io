(function () {
  const S = window.SITE;

  const enc = (p) => p.split("/").map(encodeURIComponent).join("/");
  const rawUrl = (it) =>
    `https://raw.githubusercontent.com/${S.GITHUB_USER}/${it.repo}/${S.BRANCH}/${enc(it.path)}`;
  const downloadUrl = (it) =>
    `https://github.com/${S.GITHUB_USER}/${it.repo}/raw/${S.BRANCH}/${enc(it.path)}`;
  const isPdf = (it) => /\.pdf$/i.test(it.path);

  function viewerUrls(it) {
    const src = encodeURIComponent(rawUrl(it));
    if (isPdf(it)) {
      const u = `https://docs.google.com/viewer?url=${src}&embedded=true`;
      return { embed: u, full: `https://docs.google.com/viewer?url=${src}` };
    }
    return {
      embed: `https://view.officeapps.live.com/op/embed.aspx?src=${src}`,
      full: `https://view.officeapps.live.com/op/view.aspx?src=${src}`,
    };
  }

  /* ---------- lists ---------- */
  function row(it, kind) {
    const meta = kind === "pitches" ? it.position : it.sector;
    const tag = kind === "pitches" && it.position
      ? `<span class="tag tag-${it.position.toLowerCase()}">${it.position}</span>`
      : meta ? `<span class="meta">${meta}</span>` : "";
    const btn = document.createElement("button");
    btn.className = "row";
    btn.type = "button";
    btn.innerHTML = `
      <span class="ticker">${it.ticker}</span>
      <span class="company">${it.company}</span>
      ${tag}
      <span class="go">${isPdf(it) ? "Read" : "Open"} <span aria-hidden="true">→</span></span>`;
    btn.addEventListener("click", () => openViewer(it, kind));
    return btn;
  }

  document.querySelectorAll("[data-list]").forEach((el) => {
    const kind = el.dataset.list;
    const items = S[kind] || [];
    if (!items.length) {
      el.innerHTML = `<p class="empty">Nothing here yet.</p>`;
      return;
    }
    items.forEach((it) => el.appendChild(row(it, kind)));
  });

  /* ---------- viewer ---------- */
  const dlg = document.createElement("dialog");
  dlg.className = "viewer";
  dlg.innerHTML = `
    <header class="viewer-bar">
      <div class="viewer-title"><span class="ticker"></span><span class="company"></span></div>
      <div class="viewer-actions">
        <a class="btn" data-full target="_blank" rel="noopener">New tab</a>
        <a class="btn" data-dl>Download</a>
        <button class="btn btn-close" type="button" aria-label="Close viewer">Close ✕</button>
      </div>
    </header>
    <div class="viewer-body">
      <div class="viewer-loading">Loading…</div>
      <iframe title="Document viewer" allowfullscreen></iframe>
    </div>`;
  document.body.appendChild(dlg);

  const frame = dlg.querySelector("iframe");
  const loading = dlg.querySelector(".viewer-loading");
  frame.addEventListener("load", () => {
    if (frame.src && frame.src !== "about:blank") loading.hidden = true;
  });

  function openViewer(it, kind) {
    const urls = viewerUrls(it);
    dlg.querySelector(".viewer-title .ticker").textContent = it.ticker;
    dlg.querySelector(".viewer-title .company").textContent = it.company;
    dlg.querySelector("[data-full]").href = urls.full;
    dlg.querySelector("[data-dl]").href = downloadUrl(it);
    loading.hidden = false;
    frame.src = urls.embed;
    dlg.showModal();
    document.documentElement.classList.add("no-scroll");
    history.replaceState(null, "", `#${kind}-${it.ticker}`);
  }

  function closeViewer() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener("close", () => {
    frame.src = "about:blank";
    document.documentElement.classList.remove("no-scroll");
    history.replaceState(null, "", location.pathname);
  });
  dlg.querySelector(".btn-close").addEventListener("click", closeViewer);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) closeViewer(); });

  // Deep links, e.g. models.html#models-VZ
  const m = location.hash.match(/^#(models|pitches)-(.+)$/);
  if (m) {
    const it = (S[m[1]] || []).find((x) => x.ticker === decodeURIComponent(m[2]));
    if (it) openViewer(it, m[1]);
  }
})();
