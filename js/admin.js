/* Chicrestempire store manager.
   Products and categories live in data/store.json in the GitHub repository.
   Saving commits that file (and any new photos) through the GitHub API with a
   personal access token that stays in this browser only. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const CFG = { owner: "kosisostanislaus-ux", repo: "chicrestempire", branch: "main", file: "data/store.json" };
  const KEY = "ce_admin_token";
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } },
  };

  const CAT_ICONS = ["catSolar", "catSofa", "catPot", "catPhone", "catDress", "catShirt", "catRomper", "catHeel", "catSneaker", "catKids", "catBaby", "catDerby", "catBag", "catPerfume", "catJar", "catWig", "catPill", "catRing", "catBear", "catBox"];
  const TINTS = ["#FCE7D6", "#EFE4F2", "#FBE3DC", "#E4E6F6", "#F8DDE4", "#E6E9EE", "#E2F0EC", "#F7DDD3", "#F9DCD5", "#F4E3EE", "#FBE8DF", "#EDE1DA", "#E3F1E4", "#F6ECD6", "#E4ECF8", "#ECEAE6"];

  const S = {
    token: store.get(KEY) || "",
    data: null,          // { categories, products } being edited
    saved: "",           // JSON of the last published state
    sha: null,
    images: {},          // path -> { b64, url } waiting to be uploaded
    tab: "products",
    q: "", fcat: "all",
    preview: false,
  };

  /* ---------- Base64 helpers (UTF-8 safe) ---------- */
  const toB64 = (str) => { const bytes = new TextEncoder().encode(str); let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); };
  const fromB64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));

  /* ---------- GitHub API ---------- */
  const api = (path, opts = {}) => fetch(`https://api.github.com/repos/${CFG.owner}/${CFG.repo}/contents/${path}${opts.method ? "" : "?ref=" + CFG.branch + "&t=" + Date.now()}`, {
    ...opts,
    headers: { Authorization: "Bearer " + S.token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(opts.body ? { "Content-Type": "application/json" } : {}) },
  }).then(async (r) => {
    const body = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(body.message || "GitHub said no (" + r.status + ")"); e.status = r.status; throw e; }
    return body;
  });
  async function loadRemote() {
    const res = await api(CFG.file);
    S.sha = res.sha;
    S.data = JSON.parse(fromB64(res.content));
    S.saved = JSON.stringify(S.data);
  }
  async function loadLocal() {
    const r = await fetch("data/store.json", { cache: "no-cache" });
    S.data = await r.json();
    S.saved = JSON.stringify(S.data);
  }
  const putFile = (path, b64, message, sha) => api(path, { method: "PUT", body: JSON.stringify({ message, content: b64, branch: CFG.branch, ...(sha ? { sha } : {}) }) });

  /* ---------- Small UI helpers ---------- */
  let toastT;
  function toast(msg, ic = "check") {
    const t = $("#toast");
    t.innerHTML = `<span class="t-ico">${icon(ic)}</span><span>${msg}</span>`;
    t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 3800);
  }
  const slug = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "item";
  const uniqueId = (base, list) => { let id = base, n = 2; while (list.some((x) => x.id === id)) id = base + "-" + n++; return id; };
  const catName = (id) => (S.data.categories.find((c) => c.id === id) || {}).name || "No category";
  const imgSrc = (p) => (S.images[p] ? S.images[p].url : p);
  const dirty = () => JSON.stringify(S.data) !== S.saved || Object.keys(S.images).length > 0;
  const fmtN = (v) => "₦" + Math.round(+v || 0).toLocaleString("en-NG");
  const fmtG = (v) => "£" + (+v || 0).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function updateSavebar() {
    const bar = $("#savebar");
    const changes = dirty();
    bar.classList.toggle("on", changes);
    if (changes) {
      const imgs = Object.keys(S.images).length;
      $("#saveTxt").textContent = "You have unpublished changes" + (imgs ? ` and ${imgs} new photo${imgs > 1 ? "s" : ""}` : "");
    }
  }

  /* ---------- Screens ---------- */
  function heroBlock(title, heavy, text) {
    return `<section class="a-hero"><div class="aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <span class="eyebrow" style="color:#FF8A5C">Chicrestempire</span>
      <h1>${title} <span class="serif">${heavy}</span></h1><p>${text}</p></section>`;
  }

  function viewConnect(err) {
    $("#signOut").hidden = true;
    $("#app").innerHTML = heroBlock("Manage your store.", "Add products in minutes.", "Connect your GitHub account once on this device. After that you can add, edit and remove products and categories, and your changes go live on the shop within about a minute.") + `
    <div class="connect">
      <form class="panel" id="connectForm">
        <h2>Connect to publish</h2>
        ${err ? `<div class="err-box">${esc(err)}</div>` : ""}
        <div class="field"><label for="tok">GitHub access token</label><input class="input" id="tok" type="password" autocomplete="off" placeholder="Paste your token here" required /><span class="hint">Stored only in this browser. Use Disconnect to remove it.</span></div>
        <button class="btn btn-block">${icon("lock")} Connect and load store</button>
        <button type="button" class="btn btn-ghost btn-block" id="previewBtn">Look around without saving</button>
      </form>
      <div class="panel">
        <h2>Get a token once</h2>
        <ol class="steps-list">
          <li>Sign in to <b>github.com</b> as <b>${CFG.owner}</b>.</li>
          <li>Open <b>Settings</b>, then <b>Developer settings</b>, then <b>Personal access tokens</b>, then <b>Fine grained tokens</b>.</li>
          <li>Click <b>Generate new token</b>. Give it a name like Chicrestempire store and pick an expiry date.</li>
          <li>Under <b>Repository access</b> choose <b>Only select repositories</b> and pick <b>${CFG.repo}</b>.</li>
          <li>Under <b>Permissions</b>, set <b>Contents</b> to <b>Read and write</b>.</li>
          <li>Generate it, copy it and paste it here.</li>
        </ol>
        <div class="note-box">Keep the token private. Anyone with it can change the shop's files.</div>
      </div>
    </div>`;
    $("#connectForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      S.token = $("#tok").value.trim();
      const btn = $("#connectForm .btn"); btn.disabled = true; btn.textContent = "Connecting";
      try { await loadRemote(); store.set(KEY, S.token); S.preview = false; viewManage(); toast("Connected. Your store is loaded."); }
      catch (er) { S.token = ""; viewConnect(er.status === 401 ? "That token was not accepted. Check it was copied fully and has Contents read and write access." : er.status === 404 ? "The token cannot see the " + CFG.repo + " repository. Give it access to that repository." : er.message); }
    });
    $("#previewBtn").addEventListener("click", async () => {
      try { await loadLocal(); S.preview = true; viewManage(); toast("Preview mode. Connect a token to publish.", "eye"); }
      catch (er) { viewConnect("Could not load the store data: " + er.message); }
    });
  }

  function viewManage() {
    $("#signOut").hidden = S.preview;
    const d = S.data;
    $("#app").innerHTML = heroBlock("Your catalogue.", `${d.products.length} products in ${d.categories.length} categories.`, S.preview ? "Preview mode. You can try every screen, but changes cannot be published until you connect a token." : "Make your changes below, then press Publish changes. The shop updates within about a minute.") + `
    <div class="toolbar">
      <div class="tabs-a" role="tablist"><button class="${S.tab === "products" ? "on" : ""}" data-tab="products">Products (${d.products.length})</button><button class="${S.tab === "categories" ? "on" : ""}" data-tab="categories">Categories (${d.categories.length})</button></div>
      <span class="grow"></span>
      ${S.tab === "products" ? `<button class="btn btn-sm" id="addProduct">${icon("plus")} Add product</button>` : `<button class="btn btn-sm" id="addCategory">${icon("plus")} Add category</button>`}
    </div>
    ${S.tab === "products" ? `
    <div class="toolbar">
      <input class="input grow" id="q" type="search" placeholder="Search products" value="${esc(S.q)}" />
      <div class="field" style="min-width:220px"><select id="fcat"><option value="all">All categories</option>${d.categories.map((c) => `<option value="${c.id}" ${S.fcat === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
    </div>
    <div class="rows" id="rows"></div>` : `<div class="rows" id="rows"></div>`}`;
    $$(".tabs-a button").forEach((b) => b.addEventListener("click", () => { S.tab = b.dataset.tab; viewManage(); }));
    const ap = $("#addProduct"); if (ap) ap.addEventListener("click", () => editProduct(null));
    const ac = $("#addCategory"); if (ac) ac.addEventListener("click", () => editCategory(null));
    const q = $("#q"); if (q) q.addEventListener("input", () => { S.q = q.value; paintRows(); });
    const fc = $("#fcat"); if (fc) fc.addEventListener("change", () => { S.fcat = fc.value; paintRows(); });
    paintRows();
    updateSavebar();
  }

  function paintRows() {
    const box = $("#rows"); if (!box) return;
    const d = S.data;
    const saved = JSON.parse(S.saved);
    const changedP = (p) => JSON.stringify(saved.products.find((x) => x.id === p.id)) !== JSON.stringify(p);
    const changedC = (c) => JSON.stringify(saved.categories.find((x) => x.id === c.id)) !== JSON.stringify(c);
    if (S.tab === "products") {
      const t = S.q.trim().toLowerCase();
      const list = d.products.filter((p) => (S.fcat === "all" || p.cat === S.fcat) && (!t || (p.name + " " + catName(p.cat)).toLowerCase().includes(t)));
      box.innerHTML = list.length ? list.map((p) => `
        <div class="row ${changedP(p) ? "changed" : ""}">
          <img src="${esc(imgSrc(p.images[0] || ""))}" alt="" />
          <div style="min-width:0"><strong>${esc(p.name)}<span class="pill-s ${p.status === "preorder" ? "pre" : "ok"}">${p.status === "preorder" ? "Preorder" : "Available"}</span>${p.type === "Wholesale" ? '<span class="pill-s new">Wholesale</span>' : ""}</strong><small>${esc(catName(p.cat))} · ${p.stock} in stock</small></div>
          <div class="money">${fmtN(p.ngn)}<small>${fmtG(p.gbp)}</small></div>
          <div class="acts"><button class="sm-btn" data-edit="${esc(p.id)}">Edit</button><button class="sm-btn danger" data-del="${esc(p.id)}">Delete</button></div>
        </div>`).join("") : `<div class="empty-a">No products match. Try another search or add a new product.</div>`;
      $$("[data-edit]", box).forEach((b) => b.addEventListener("click", () => editProduct(b.dataset.edit)));
      $$("[data-del]", box).forEach((b) => b.addEventListener("click", () => armDelete(b, () => { S.data.products = S.data.products.filter((p) => p.id !== b.dataset.del); viewManage(); toast("Product removed. Publish to update the shop.", "trash"); })));
    } else {
      box.innerHTML = d.categories.map((c, i) => {
        const n = d.products.filter((p) => p.cat === c.id).length;
        return `<div class="row ${changedC(c) ? "changed" : ""}">
          <span class="ri" style="background:${esc(c.tint || "#EEE")}">${icon(c.icon || "catBox")}</span>
          <div style="min-width:0"><strong>${esc(c.name)}</strong><small>${esc(c.label || "")} · ${n} product${n === 1 ? "" : "s"}</small></div>
          <div class="acts"><button class="sm-btn" data-up="${i}" aria-label="Move up" ${i === 0 ? "disabled" : ""}>↑</button><button class="sm-btn" data-down="${i}" aria-label="Move down" ${i === d.categories.length - 1 ? "disabled" : ""}>↓</button></div>
          <div class="acts"><button class="sm-btn" data-edit="${esc(c.id)}">Edit</button><button class="sm-btn danger" data-del="${esc(c.id)}" ${n ? `title="Move or delete its products first"` : ""}>Delete</button></div>
        </div>`;
      }).join("");
      const move = (i, j) => { const a = S.data.categories; [a[i], a[j]] = [a[j], a[i]]; paintRows(); updateSavebar(); };
      $$("[data-up]", box).forEach((b) => b.addEventListener("click", () => move(+b.dataset.up, +b.dataset.up - 1)));
      $$("[data-down]", box).forEach((b) => b.addEventListener("click", () => move(+b.dataset.down, +b.dataset.down + 1)));
      $$("[data-edit]", box).forEach((b) => b.addEventListener("click", () => editCategory(b.dataset.edit)));
      $$("[data-del]", box).forEach((b) => b.addEventListener("click", () => {
        const id = b.dataset.del;
        if (S.data.products.some((p) => p.cat === id)) { toast("This category still has products. Move or delete them first.", "box"); return; }
        armDelete(b, () => { S.data.categories = S.data.categories.filter((c) => c.id !== id); viewManage(); toast("Category removed. Publish to update the shop.", "trash"); });
      }));
    }
    updateSavebar();
  }

  function armDelete(btn, go) {
    if (btn.classList.contains("armed")) { go(); return; }
    btn.classList.add("armed"); btn.textContent = "Tap again to delete";
    setTimeout(() => { if (btn.isConnected) { btn.classList.remove("armed"); btn.textContent = "Delete"; } }, 3500);
  }

  /* ---------- Sheet (side panel) ---------- */
  function openSheet(title, body, onSave) {
    closeSheet();
    const el = document.createElement("div");
    el.className = "sheet"; el.id = "sheet";
    el.innerHTML = `<form class="sheet-in" novalidate>
      <div class="sheet-head"><h2>${title}</h2><button type="button" class="icon-btn" data-close aria-label="Close">${icon("close")}</button></div>
      <div class="sheet-body">${body}</div>
      <div class="sheet-foot"><button type="button" class="btn btn-ghost btn-sm" data-close>Cancel</button><button class="btn btn-sm">${icon("check")} Save</button></div>
    </form>`;
    document.body.appendChild(el);
    document.body.style.overflow = "hidden";
    el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-close]")) closeSheet(); });
    $("form", el).addEventListener("submit", (e) => { e.preventDefault(); if (onSave($("form", el)) !== false) closeSheet(); });
    return el;
  }
  function closeSheet() { const s = $("#sheet"); if (s) s.remove(); document.body.style.overflow = ""; }
  const fieldErr = (el, on) => { const f = el.closest(".field"); if (f) f.classList.toggle("err", on); return on; };

  /* ---------- Product editor ---------- */
  function editProduct(id) {
    const d = S.data;
    const p = id ? JSON.parse(JSON.stringify(d.products.find((x) => x.id === id))) : { name: "", cat: S.fcat !== "all" ? S.fcat : (d.categories[0] || {}).id, type: "Retail", status: "available", ngn: "", gbp: "", sizes: ["One size"], stock: 10, min: 1, images: [], desc: "", details: [] };
    let imgs = [...(p.images || [])];
    const sheet = openSheet(id ? "Edit product" : "Add product", `
      <div class="field"><label for="pName">Product name <i>*</i></label><input class="input" id="pName" value="${esc(p.name)}" placeholder="For example 200W Solar Panel" /><span class="err-msg">Give the product a name</span></div>
      <div class="grid2">
        <div class="field"><label for="pCat">Category <i>*</i></label><select id="pCat">${d.categories.map((c) => `<option value="${c.id}" ${p.cat === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="pAud">Made for</label><input class="input" id="pAud" value="${esc(p.audience || "")}" placeholder="Optional, for example Women or Kids" /></div>
      </div>
      <div class="field"><label>Photos <i>*</i></label>
        <div class="imgs" id="pImgs"></div>
        <span class="hint">The first photo is the cover. Photos are resized automatically before upload.</span><span class="err-msg">Add at least one photo</span>
        <input type="file" id="pFile" accept="image/*" multiple hidden />
      </div>
      <div class="grid2">
        <div class="field"><label for="pNgn">Price in Naira <i>*</i></label><input class="input" id="pNgn" inputmode="decimal" value="${esc(p.ngn)}" placeholder="145000" /><span class="err-msg">Enter a price</span></div>
        <div class="field"><label for="pGbp">Price in Pounds <i>*</i></label><input class="input" id="pGbp" inputmode="decimal" value="${esc(p.gbp)}" placeholder="79" /><span class="err-msg">Enter a price</span></div>
      </div>
      <div class="grid2">
        <div class="field"><label for="pWasN">Old Naira price</label><input class="input" id="pWasN" inputmode="decimal" value="${esc(p.was ? p.was.ngn : "")}" placeholder="Optional, shows a deal" /></div>
        <div class="field"><label for="pWasG">Old Pound price</label><input class="input" id="pWasG" inputmode="decimal" value="${esc(p.was ? p.was.gbp : "")}" placeholder="Optional" /></div>
      </div>
      <div class="grid3">
        <div class="field"><label for="pType">Sold as</label><select id="pType"><option ${p.type === "Retail" ? "selected" : ""}>Retail</option><option ${p.type === "Wholesale" ? "selected" : ""}>Wholesale</option></select></div>
        <div class="field"><label for="pStatus">Stock status</label><select id="pStatus"><option value="available" ${p.status === "available" ? "selected" : ""}>Available now</option><option value="preorder" ${p.status === "preorder" ? "selected" : ""}>Preorder</option></select></div>
        <div class="field"><label for="pStock">Quantity in stock</label><input class="input" id="pStock" inputmode="numeric" value="${esc(p.stock)}" /></div>
      </div>
      <div class="field"><label for="pNote">Delivery note</label><input class="input" id="pNote" value="${esc(p.note || "")}" placeholder="Optional, for example Arrives within 7 days" /></div>
      <div class="grid3">
        <div class="field"><label for="pMin">Minimum order</label><input class="input" id="pMin" inputmode="numeric" value="${esc(p.min || 1)}" /></div>
        <div class="field"><label for="pUnit">Counted in</label><input class="input" id="pUnit" value="${esc(p.unit || "")}" placeholder="pieces, pairs, sets" /></div>
        <div class="field"><label for="pOptLabel">Option name</label><input class="input" id="pOptLabel" value="${esc(p.optionLabel || "")}" placeholder="Size, Colour, Capacity" /></div>
      </div>
      <div class="field"><label for="pSizes">Options customers choose from</label><input class="input" id="pSizes" value="${esc((p.sizes || []).join(", "))}" placeholder="Separate with commas, for example 36, 37, 38 or Black, White" /><span class="hint">Leave as One size if there is nothing to choose.</span></div>
      <div class="field"><label for="pDesc">Description <i>*</i></label><textarea id="pDesc" placeholder="What it is, who it is for and why it is good">${esc(p.desc)}</textarea><span class="err-msg">Write a short description</span></div>
      <div class="field"><label for="pDetails">Key details</label><textarea id="pDetails" style="height:110px" placeholder="One per line, for example 200 watt output">${esc((p.details || []).join("\n"))}</textarea></div>
      <div class="checks">
        <label class="check"><input type="checkbox" id="pFeat" ${p.featured ? "checked" : ""} /> Show on home page</label>
        <label class="check"><input type="checkbox" id="pNew" ${p.isNew ? "checked" : ""} /> Mark as new</label>
      </div>`, (form) => {
      const v = (sel) => $(sel, form).value.trim();
      let bad = false;
      bad = fieldErr($("#pName", form), !v("#pName")) || bad;
      bad = fieldErr($("#pNgn", form), !(+v("#pNgn").replace(/,/g, "") > 0)) || bad;
      bad = fieldErr($("#pGbp", form), !(+v("#pGbp").replace(/,/g, "") > 0)) || bad;
      bad = fieldErr($("#pDesc", form), !v("#pDesc")) || bad;
      bad = fieldErr($("#pImgs", form), !imgs.length) || bad;
      if (bad) { const f = $(".field.err", form); f && f.scrollIntoView({ behavior: "smooth", block: "center" }); return false; }
      const num = (s) => +String(s).replace(/,/g, "");
      const out = {
        id: id || uniqueId(slug(v("#pName")), d.products),
        name: v("#pName"), cat: v("#pCat"), type: v("#pType"), status: v("#pStatus"),
        ngn: num(v("#pNgn")), gbp: num(v("#pGbp")),
        sizes: v("#pSizes") ? v("#pSizes").split(",").map((s) => s.trim()).filter(Boolean) : ["One size"],
        stock: Math.max(0, parseInt(v("#pStock"), 10) || 0), min: Math.max(1, parseInt(v("#pMin"), 10) || 1),
        images: imgs, desc: v("#pDesc"),
        details: v("#pDetails").split("\n").map((s) => s.trim()).filter(Boolean),
      };
      if (v("#pAud")) out.audience = v("#pAud");
      if (v("#pNote")) out.note = v("#pNote");
      if (v("#pUnit")) out.unit = v("#pUnit");
      if (v("#pOptLabel")) out.optionLabel = v("#pOptLabel");
      if (num(v("#pWasN")) > 0 && num(v("#pWasG")) > 0) out.was = { ngn: num(v("#pWasN")), gbp: num(v("#pWasG")) };
      if ($("#pFeat", form).checked) out.featured = true;
      if ($("#pNew", form).checked) out.isNew = true;
      // forget uploads that were removed from this product
      Object.keys(S.images).forEach((k) => { if ((p.images || []).concat(imgs).includes(k) && !imgs.includes(k) && !S.data.products.some((x) => x.id !== out.id && x.images.includes(k))) delete S.images[k]; });
      if (id) S.data.products[S.data.products.findIndex((x) => x.id === id)] = out;
      else S.data.products.unshift(out);
      viewManage();
      toast(id ? "Product updated. Publish to update the shop." : "Product added. Publish to put it in the shop.");
    });

    const paintImgs = () => {
      $("#pImgs", sheet).innerHTML = imgs.map((src, i) => `<div class="im"><img src="${esc(imgSrc(src))}" alt="" />${i === 0 ? '<span class="first">COVER</span>' : `<button type="button" data-cover="${i}" class="first" style="cursor:pointer;width:auto;height:auto;border-radius:6px;background:#fff;color:var(--ink)">Make cover</button>`}<button type="button" data-rm="${i}" aria-label="Remove photo">${icon("close")}</button></div>`).join("") +
        `<label class="add-img" for="pFile">${icon("plus")}<span>Add photos</span></label>`;
      $$("[data-rm]", sheet).forEach((b) => b.addEventListener("click", () => { imgs.splice(+b.dataset.rm, 1); paintImgs(); }));
      $$("[data-cover]", sheet).forEach((b) => b.addEventListener("click", () => { const [m] = imgs.splice(+b.dataset.cover, 1); imgs.unshift(m); paintImgs(); }));
    };
    paintImgs();
    $("#pFile", sheet).addEventListener("change", async (e) => {
      const files = [...e.target.files]; e.target.value = "";
      const base = slug($("#pName", sheet).value || "product");
      for (const f of files) {
        try {
          const { b64, url } = await shrink(f);
          const path = `assets/img/products/${base}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;
          S.images[path] = { b64, url };
          imgs.push(path);
          paintImgs();
        } catch (er) { toast("Could not read " + esc(f.name) + ". Try a JPG or PNG photo.", "close"); }
      }
      fieldErr($("#pImgs", sheet), false);
    });
  }

  /* Resize a photo to at most 1400px and compress it as JPEG */
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const src = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1400, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL("image/jpeg", 0.84);
        URL.revokeObjectURL(src);
        resolve({ url, b64: url.split(",")[1] });
      };
      img.onerror = () => { URL.revokeObjectURL(src); reject(new Error("image")); };
      img.src = src;
    });
  }

  /* ---------- Category editor ---------- */
  function editCategory(id) {
    const d = S.data;
    const c = id ? { ...d.categories.find((x) => x.id === id) } : { name: "", short: "", label: "", icon: "catBox", tint: TINTS[d.categories.length % TINTS.length] };
    const sheet = openSheet(id ? "Edit category" : "Add category", `
      <div class="field"><label for="cName">Category name <i>*</i></label><input class="input" id="cName" value="${esc(c.name)}" placeholder="For example Phone Accessories" /><span class="err-msg">Give the category a name</span></div>
      <div class="grid2">
        <div class="field"><label for="cShort">Short name</label><input class="input" id="cShort" value="${esc(c.short || "")}" placeholder="Shown on product cards, for example Phones" /></div>
        <div class="field"><label for="cLabel">Tagline</label><input class="input" id="cLabel" value="${esc(c.label || "")}" placeholder="For example Cases, chargers and more" /></div>
      </div>
      <div class="field"><label>Icon</label><div class="icon-pick" id="cIcons">${CAT_ICONS.map((n) => `<button type="button" class="${c.icon === n ? "on" : ""}" data-ic="${n}" aria-label="${n.replace("cat", "")}">${icon(n)}</button>`).join("")}</div></div>
      <div class="field"><label>Colour</label><div class="tints" id="cTints">${TINTS.map((t) => `<button type="button" class="${c.tint === t ? "on" : ""}" data-t="${t}" style="background:${t}" aria-label="Colour ${t}"></button>`).join("")}<input type="color" id="cTintCustom" value="${esc(c.tint || "#EEEEEE")}" aria-label="Custom colour" style="width:44px;height:34px;border:0;background:none" /></div></div>
      ${id ? `<p class="muted" style="margin:0;font-size:13px">The web address of this category stays the same: #shop-${esc(c.id)}</p>` : ""}`, (form) => {
      const name = $("#cName", form).value.trim();
      if (fieldErr($("#cName", form), !name)) return false;
      const out = { id: id || uniqueId(slug(name), d.categories), name, short: $("#cShort", form).value.trim() || name, label: $("#cLabel", form).value.trim(), icon: c.icon, tint: c.tint };
      if (c.img) out.img = c.img;
      if (id) d.categories[d.categories.findIndex((x) => x.id === id)] = out; else d.categories.push(out);
      S.tab = "categories"; viewManage();
      toast(id ? "Category updated. Publish to update the shop." : "Category added. Publish to put it in the shop.");
    });
    $$("#cIcons button", sheet).forEach((b) => b.addEventListener("click", () => { c.icon = b.dataset.ic; $$("#cIcons button", sheet).forEach((x) => x.classList.toggle("on", x === b)); }));
    $$("#cTints button", sheet).forEach((b) => b.addEventListener("click", () => { c.tint = b.dataset.t; $$("#cTints button", sheet).forEach((x) => x.classList.toggle("on", x === b)); }));
    $("#cTintCustom", sheet).addEventListener("input", (e) => { c.tint = e.target.value.toUpperCase(); $$("#cTints button", sheet).forEach((x) => x.classList.remove("on")); });
  }

  /* ---------- Publish ---------- */
  async function publish() {
    if (S.preview) { toast("Connect your GitHub token to publish changes.", "lock"); return; }
    const btn = $("#publish"); btn.disabled = true;
    try {
      // upload only photos still used by a product
      const used = new Set(S.data.products.flatMap((p) => p.images));
      const paths = Object.keys(S.images).filter((p) => used.has(p));
      let i = 0;
      for (const path of paths) {
        i++; $("#saveTxt").textContent = `Uploading photo ${i} of ${paths.length}`;
        await putFile(path, S.images[path].b64, "Add product photo " + path.split("/").pop());
      }
      $("#saveTxt").textContent = "Saving the catalogue";
      // pick up the latest file version so we do not overwrite someone else's save
      const latest = await api(CFG.file);
      if (latest.sha !== S.sha && fromB64(latest.content).trim() !== S.saved.trim()) {
        throw Object.assign(new Error("The store was changed somewhere else since you loaded it. Reload this page to get the latest version, then make your change again."), { status: 409 });
      }
      const json = JSON.stringify(S.data, null, 2) + "\n";
      const res = await putFile(CFG.file, toB64(json), "Update catalogue from the store manager", latest.sha);
      S.sha = res.content.sha; S.saved = JSON.stringify(S.data); S.images = {};
      viewManage();
      toast("Published. The shop updates within about a minute.");
    } catch (er) {
      toast(esc(er.status === 401 ? "Your token has expired or was removed. Disconnect and connect again." : er.message), "close");
    } finally { btn.disabled = false; updateSavebar(); }
  }

  /* ---------- Boot ---------- */
  $("#aLogo").innerHTML = MARK + WORDMARK;
  $("#publish").addEventListener("click", publish);
  $("#discard").addEventListener("click", () => { S.data = JSON.parse(S.saved); S.images = {}; viewManage(); toast("Changes discarded.", "returns"); });
  $("#signOut").addEventListener("click", () => { store.del(KEY); S.token = ""; S.data = null; viewConnect(); toast("Disconnected from this browser.", "logout"); });
  window.addEventListener("beforeunload", (e) => { if (S.data && dirty()) { e.preventDefault(); e.returnValue = ""; } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  if (S.token) {
    $("#app").innerHTML = `<div class="empty-a">Loading your store</div>`;
    loadRemote().then(viewManage).catch((er) => viewConnect(er.status === 401 ? "Your saved token no longer works. Connect again with a new one." : er.message));
  } else viewConnect();
})();
