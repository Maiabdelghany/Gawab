(() => {
  const api = window.GawabApi;
  const root = document.getElementById("root");
  const dlg = document.getElementById("dlg");
  const esc = (v) => String(v ?? "—").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // Each team file adds its own part to window.AdminModules
  const modules = window.AdminModules;
  const SECTIONS = Object.assign({}, ...modules.map((m) => m.sections));
  const PAGES = [["admin", "All sections"], ["admin-users", "Users page"], ["admin-donations", "Donations page"], ["admin-approvals", "Approvals page"]];
  let data = {}, failed = [], tab = "overview", demo = false, query = "", status = "";

  const statusOf = (r) => r.status ?? (r.role === "charity" ? (r.is_verified ? "Verified" : "Pending") : r.role);
  const approvals = modules.find((m) => m.pending);
  const pending = () => approvals?.pending(data) ?? [];

  const sample = () => structuredClone(Object.assign({}, ...modules.map((m) => m.sample)));

  function login(message = "") {
    root.innerHTML = `<form class="login box"><h2>Admin sign in</h2>
      ${message ? `<p class="msg" role="alert">${esc(message)}</p>` : ""}
      <input name="email" type="email" placeholder="Email" required autocomplete="username">
      <input name="password" type="password" placeholder="Password" required autocomplete="current-password">
      <button class="btn">Sign in</button>
      <button type="button" class="act" data-do="demo">View with sample data</button></form>`;
    root.querySelector("form").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      try {
        const user = await api.login(f.get("email"), f.get("password"));
        if (user.role !== "admin") { api.logout(); return login("This account is not an admin."); }
        demo = false;
        load();
      } catch (err) { login(err.message); }
    };
  }

  async function load() {
    root.innerHTML = `<p class="main">Loading…</p>`;
    failed = [];
    if (demo) data = sample();
    else {
      try {
        if ((await api.restore()).role !== "admin") return login("Sign in with an admin account.");
      } catch (err) { return login(err.message); }
      const keys = Object.keys(SECTIONS);
      const results = await Promise.allSettled(keys.map((k) => api.get(SECTIONS[k][1])));
      data = {};
      results.forEach((r, i) => {
        if (r.status === "fulfilled") data[keys[i]] = r.value;
        else failed.push(SECTIONS[keys[i]][0]);
      });
    }
    render();
  }

  function actions(key, r) {
    const b = (act, label, cls = "", off = false) =>
      `<button class="act ${cls}" data-do="${act}" data-key="${key}" data-id="${r.id}" ${off ? 'disabled title="Needs a backend endpoint"' : ""}>${label}</button>`;
    return b("view", "View") + modules.map((m) => m.buttons?.(key, r, b, demo) ?? "").join("");
  }

  function table(key, rows) {
    const cols = SECTIONS[key][2];
    if (!rows.length) return `<p class="box">Nothing to show.</p>`;
    return `<div class="scroll"><table><thead><tr>${cols.map((c) => `<th>${c.replaceAll("_", " ")}</th>`).join("")}<th>actions</th></tr></thead><tbody>${rows
      .map((r) => `<tr>${cols.map((c) => `<td>${esc(typeof r[c] === "boolean" ? (r[c] ? "Yes" : "No") : r[c])}</td>`).join("")}<td>${actions(key, r)}</td></tr>`)
      .join("")}</tbody></table></div>`;
  }

  function rowsFor(key) {
    return (data[key] || []).filter((r) =>
      (!status || statusOf(r) === status) && Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase()));
  }

  function body() {
    if (tab === "overview") {
      const cards = Object.keys(SECTIONS).map((k) => [k, data[k]?.length ?? "—", SECTIONS[k][0]]);
      modules.forEach((m) => cards.push(...(m.cards?.(data) ?? [])));
      return `<div class="kpis">${cards.map(([k, n, l]) => `<button class="box" data-tab="${k}"><b>${n}</b>${l}</button>`).join("")}</div>`;
    }
    if (tab === "approvals") {
      const list = pending();
      return ["charities", "campaigns"].map((k) => `<h3>${SECTIONS[k][0]}</h3>${table(k, list.filter((p) => p[0] === k).map((p) => p[1]))}<br>`).join("");
    }
    return `<div id="results">${table(tab, rowsFor(tab))}</div>`;
  }

  function render() {
    const nav = [["overview", "Overview"], ...(approvals ? [["approvals", "Approvals"]] : []), ...Object.entries(SECTIONS).map(([k, v]) => [k, v[0]])];
    const title = nav.find((n) => n[0] === tab)[1];
    const options = SECTIONS[tab] ? [...new Set((data[tab] || []).map(statusOf).filter(Boolean))] : [];
    root.innerHTML = `<div class="shell"><nav class="side"><h2>Gawab admin</h2>
      ${nav.map(([k, l]) => `<button class="${k === tab ? "on" : ""}" data-tab="${k}">${l}${k === "approvals" && pending().length ? `<span>${pending().length}</span>` : ""}</button>`).join("")}
      <span class="end"></span>${PAGES.map(([file, label]) => `<a href="${file}.html${demo ? "#demo" : ""}">${label}</a>`).join("")}
      <button data-do="refresh">Refresh</button><button data-do="logout">${demo ? "Exit demo" : "Sign out"}</button></nav>
      <main class="main"><h1>${title}</h1>
      ${demo ? `<p class="msg">Sample data. Changes are not saved.</p>` : ""}
      ${failed.length ? `<p class="msg" role="alert">Could not load: ${failed.join(", ")}. Try Refresh.</p>` : ""}
      ${SECTIONS[tab] ? `<div class="tools"><input id="q" type="search" placeholder="Search" aria-label="Search" value="${query ? esc(query) : ""}">
        ${options.length ? `<select id="st" aria-label="Status"><option value="">All statuses</option>${options.map((o) => `<option ${o === status ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>` : ""}</div>` : ""}
      ${body()}</main></div>`;
    const redraw = () => (document.getElementById("results").innerHTML = table(tab, rowsFor(tab)));
    const q = document.getElementById("q"), st = document.getElementById("st");
    if (q) q.oninput = () => { query = q.value; redraw(); };
    if (st) st.onchange = () => { status = st.value; redraw(); };
  }

  async function act(action, key, id) {
    const row = data[key].find((r) => r.id === id);
    if (action === "view") {
      dlg.innerHTML = `<h3>${esc(row.title || row.name || `#${row.id}`)}</h3><dl>${Object.entries(row)
        .map(([k, v]) => `<dt>${esc(k.replaceAll("_", " "))}</dt><dd>${esc(v && typeof v === "object" ? JSON.stringify(v) : v)}</dd>`)
        .join("")}</dl><form method="dialog"><button class="act">Close</button></form>`;
      return dlg.showModal();
    }
    // confirm() keeps a single mis-click from changing real records
    if (!confirm(`${action[0].toUpperCase() + action.slice(1)} “${row.title || row.name}”?`)) return;
    try {
      for (const m of modules) await m.run?.({ action, key, id, row, data, demo, api });
      render();
    } catch (err) { alert(err.message); }
  }

  root.onclick = (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    const { tab: next, do: action, key, id } = el.dataset;
    if (next) { tab = next; query = status = ""; render(); }
    else if (action === "demo") { demo = true; load(); }
    else if (action === "logout") { if (!demo) api.logout(); demo = false; tab = "overview"; login(); }
    else if (action === "refresh") load();
    else if (action) act(action, key, Number(id));
  };

  demo = location.hash === "#demo";
  demo || api.currentUser()?.role === "admin" ? load() : login();
})();
