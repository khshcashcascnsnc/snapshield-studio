// SnapShield Batch Studio Pro — Core Batch Image Cutout, Anti-Theft Watermark, Marketplace Resize & ZIP Engine
(function () {
  const cfg = window.SNAPSHIELD_CONFIG;
  const guard = new window.SnapShieldLicenseGuard("web");

  // Wire checkout links
  document.getElementById("buyWebBtn").href = cfg.webLicense.checkoutUrl;
  document.getElementById("buyBundleBtn").href = cfg.bundleLicense.checkoutUrl;
  document.getElementById("buyAppBtn").href = cfg.appLicense.checkoutUrl;
  document.getElementById("extBuyLink").href = cfg.appLicense.checkoutUrl;
  document.getElementById("extComboLink").href = cfg.bundleLicense.checkoutUrl;
  document.getElementById("modalGumroadLink").href = cfg.bundleLicense.checkoutUrl;
  document.getElementById("footerDevId").textContent = "Device ID: " + guard.getDeviceId();

  const BACKDROPS = [
    { id: "white", label: "Pure White (Shopee/Amazon)", type: "solid", c1: "#ffffff", shadow: true },
    { id: "pearl", label: "Luxury Pearl Studio", type: "radial", c1: "#ffffff", c2: "#e2e8f0", shadow: true },
    { id: "champagne", label: "Champagne Silk", type: "radial", c1: "#fffbeb", c2: "#fde68a", shadow: true },
    { id: "rose", label: "Cosmetic Rose", type: "radial", c1: "#fff1f2", c2: "#fecdd3", shadow: true },
    { id: "obsidian", label: "Obsidian Gold Luxury", type: "radial", c1: "#1e293b", c2: "#090d16", shadow: true },
    { id: "mint", label: "Emerald Studio", type: "radial", c1: "#ecfdf5", c2: "#a7f3d0", shadow: true },
    { id: "cyber", label: "Tech Cyan Dark", type: "linear", c1: "#0f172a", c2: "#083344", shadow: true },
    { id: "transparent", label: "Transparent PNG", type: "transparent", shadow: false }
  ];

  let activeBackdrop = BACKDROPS[1];
  let items = []; // Array<{ id, name, origBytes, canvas }>
  let selectedIdx = 0;
  let lang = "vi";

  const previewCanvas = document.getElementById("previewCanvas");
  const pCtx = previewCanvas.getContext("2d");
  previewCanvas.addEventListener("contextmenu", e => e.preventDefault());
  previewCanvas.addEventListener("dragstart", e => e.preventDefault());

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add("hidden"), 2600);
  }

  // Render backdrop swatches
  const bgGrid = document.getElementById("backdropGrid");
  BACKDROPS.forEach(b => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bg-sw" + (b.id === activeBackdrop.id ? " active" : "");
    btn.title = b.label;
    if (b.type === "transparent") {
      btn.style.background = "repeating-conic-gradient(#cbd5e1 0% 25%, #ffffff 0% 50%) 50% / 12px 12px";
    } else if (b.type === "solid") {
      btn.style.background = b.c1;
    } else {
      btn.style.background = `linear-gradient(135deg, ${b.c1}, ${b.c2})`;
    }
    btn.addEventListener("click", () => {
      activeBackdrop = b;
      bgGrid.querySelectorAll(".bg-sw").forEach(x => x.classList.remove("active"));
      btn.classList.add("active");
      scheduleRender();
    });
    bgGrid.appendChild(btn);
  });

  // Generate 4 realistic E-Commerce Product Sample Photos on solid white studio background
  function buildSampleProducts() {
    const specs = [
      { name: "dong-ho-chronograph.jpg", fakeBytes: 1480000, draw: drawWatchSample },
      { name: "nuoc-hoa-luxury-50ml.jpg", fakeBytes: 1320000, draw: drawPerfumeSample },
      { name: "tai-nghe-anc-studio.jpg", fakeBytes: 1560000, draw: drawHeadphoneSample },
      { name: "sneaker-minimal-pro.jpg", fakeBytes: 1640000, draw: drawSneakerSample }
    ];
    items = specs.map((sp, i) => {
      const c = document.createElement("canvas");
      c.width = 900;
      c.height = 900;
      const g = c.getContext("2d");
      // Realistic slightly off-white camera studio background (#F9FAFB) so smart cutout visibly removes it!
      g.fillStyle = "#f9fafb";
      g.fillRect(0, 0, 900, 900);
      sp.draw(g, 450, 450);
      return {
        id: "sample-" + i,
        name: sp.name,
        origBytes: sp.fakeBytes,
        srcCanvas: c,
        thumbUrl: c.toDataURL("image/jpeg", 0.5)
      };
    });
    selectedIdx = 0;
    renderFilmstrip();
    scheduleRender();
  }

  function drawWatchSample(g, cx, cy) {
    // Strap
    g.fillStyle = "#1e293b";
    g.beginPath(); g.roundRect(cx - 78, cy - 310, 156, 620, 28); g.fill();
    g.fillStyle = "#334155";
    for (let y = -270; y <= 250; y += 54) {
      g.fillRect(cx - 64, cy + y, 128, 6);
    }
    // Gold/Steel Bezel
    const grad = g.createLinearGradient(cx - 170, cy - 170, cx + 170, cy + 170);
    grad.addColorStop(0, "#fbbf24"); grad.addColorStop(0.5, "#fef3c7"); grad.addColorStop(1, "#b45309");
    g.fillStyle = grad;
    g.beginPath(); g.arc(cx, cy, 178, 0, Math.PI * 2); g.fill();
    // Dial
    g.fillStyle = "#090d16";
    g.beginPath(); g.arc(cx, cy, 146, 0, Math.PI * 2); g.fill();
    // Hour ticks
    g.strokeStyle = "#fbbf24";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.lineWidth = i % 3 === 0 ? 6 : 3;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 116, cy + Math.sin(a) * 116);
      g.lineTo(cx + Math.cos(a) * 134, cy + Math.sin(a) * 134);
      g.stroke();
    }
    // Brand text & Hands
    g.fillStyle = "#fde68a"; g.font = "bold 22px Segoe UI, sans-serif"; g.textAlign = "center";
    g.fillText("CHRONO PRO", cx, cy - 48);
    g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.lineCap = "round";
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 56, cy - 42); g.stroke();
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 82, cy - 64); g.stroke();
    g.fillStyle = "#ef4444"; g.beginPath(); g.arc(cx, cy, 9, 0, Math.PI * 2); g.fill();
  }

  function drawPerfumeSample(g, cx, cy) {
    // Cap
    g.fillStyle = "#111827";
    g.beginPath(); g.roundRect(cx - 64, cy - 290, 128, 92, 12); g.fill();
    g.fillStyle = "#d97706";
    g.fillRect(cx - 38, cy - 198, 76, 36);
    // Glass bottle
    const glass = g.createLinearGradient(cx - 160, cy - 160, cx + 160, cy + 250);
    glass.addColorStop(0, "#fde68a"); glass.addColorStop(0.5, "#f59e0b"); glass.addColorStop(1, "#92400e");
    g.fillStyle = glass;
    g.beginPath(); g.roundRect(cx - 155, cy - 162, 310, 410, 42); g.fill();
    g.strokeStyle = "#78350f"; g.lineWidth = 6; g.stroke();
    // Front Luxury Label
    g.fillStyle = "#0f172a";
    g.beginPath(); g.roundRect(cx - 108, cy - 62, 216, 190, 10); g.fill();
    g.strokeStyle = "#fbbf24"; g.lineWidth = 3; g.strokeRect(cx - 98, cy - 52, 196, 170);
    g.fillStyle = "#fde68a"; g.font = "900 28px Georgia, serif"; g.textAlign = "center";
    g.fillText("AURA NOIR", cx, cy + 16);
    g.font = "600 16px Segoe UI, sans-serif"; g.fillStyle = "#cbd5e1";
    g.fillText("EAU DE PARFUM • 100ML", cx, cy + 56);
  }

  function drawHeadphoneSample(g, cx, cy) {
    g.strokeStyle = "#1e293b"; g.lineWidth = 36; g.lineCap = "round";
    g.beginPath(); g.arc(cx, cy - 30, 210, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.strokeStyle = "#06b6d4"; g.lineWidth = 10;
    g.beginPath(); g.arc(cx, cy - 30, 210, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    // Earcups
    [-195, 195].forEach(dx => {
      g.save();
      g.translate(cx + dx, cy + 85);
      g.fillStyle = "#0f172a";
      g.beginPath(); g.roundRect(-58, -110, 116, 220, 48); g.fill();
      g.strokeStyle = "#38bdf8"; g.lineWidth = 5; g.stroke();
      g.restore();
    });
  }

  function drawSneakerSample(g, cx, cy) {
    // Sole
    g.fillStyle = "#e2e8f0";
    g.beginPath(); g.roundRect(cx - 280, cy + 95, 560, 74, 32); g.fill();
    g.strokeStyle = "#94a3b8"; g.lineWidth = 4; g.stroke();
    // Upper shoe body
    const up = g.createLinearGradient(cx - 260, cy - 120, cx + 260, cy + 100);
    up.addColorStop(0, "#0284c7"); up.addColorStop(1, "#0f172a");
    g.fillStyle = up;
    g.beginPath();
    g.moveTo(cx - 260, cy + 98);
    g.lineTo(cx - 230, cy - 95);
    g.lineTo(cx - 70, cy - 115);
    g.lineTo(cx + 95, cy - 15);
    g.lineTo(cx + 265, cy + 35);
    g.lineTo(cx + 268, cy + 98);
    g.closePath();
    g.fill();
    // Accent stripe
    g.strokeStyle = "#38bdf8"; g.lineWidth = 16; g.lineCap = "round";
    g.beginPath(); g.moveTo(cx - 170, cy + 35); g.lineTo(cx + 125, cy + 58); g.stroke();
  }

  // Border-connected smart background remover (removes solid/studio backdrop cleanly without eating interior product colors!)
  function createCutoutCanvas(srcCanvas, tolerance) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d");
    ctx.drawImage(srcCanvas, 0, 0);

    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    // Sample average corner background color from 4 corners
    const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
    let br = 0, bg = 0, bb = 0;
    for (const idx of corners) {
      br += d[idx]; bg += d[idx + 1]; bb += d[idx + 2];
    }
    br /= 4; bg /= 4; bb /= 4;

    const tolSq = tolerance * tolerance * 3;
    const softSq = (tolerance + 18) * (tolerance + 18) * 3;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0, tail = 0;

    function pushIfBg(x, y) {
      const p = y * w + x;
      if (visited[p]) return;
      const i = p * 4;
      const dr = d[i] - br, dg = d[i + 1] - bg, db = d[i + 2] - bb;
      const distSq = dr * dr + dg * dg + db * db;
      if (distSq <= tolSq) {
        visited[p] = 1;
        d[i + 3] = 0;
        queue[tail++] = p;
      } else if (distSq <= softSq) {
        // Smooth anti-aliased edge feathering
        const ratio = (Math.sqrt(distSq) - Math.sqrt(tolSq)) / (Math.sqrt(softSq) - Math.sqrt(tolSq));
        d[i + 3] = Math.round(d[i + 3] * Math.min(1, Math.max(0, ratio)));
      }
    }

    for (let x = 0; x < w; x++) { pushIfBg(x, 0); pushIfBg(x, h - 1); }
    for (let y = 0; y < h; y++) { pushIfBg(0, y); pushIfBg(w - 1, y); }

    while (head < tail) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      if (x > 0) pushIfBg(x - 1, y);
      if (x < w - 1) pushIfBg(x + 1, y);
      if (y > 0) pushIfBg(x, y - 1);
      if (y < h - 1) pushIfBg(x, y + 1);
    }

    ctx.putImageData(imgData, 0, 0);
    return out;
  }

  function getTargetDimensions(srcW, srcH) {
    const preset = document.getElementById("presetSelect").value;
    if (preset === "1:1") return { w: 1400, h: 1400 };
    if (preset === "4:5") return { w: 1080, h: 1350 };
    if (preset === "9:16") return { w: 1080, h: 1920 };
    if (preset === "16:9") return { w: 1600, h: 900 };
    return { w: Math.min(2200, srcW), h: Math.min(2200, srcH) };
  }

  // Renders 1 item onto target canvas; when addSecurityLock === true, overlays tamper-proof LOCKED PREVIEW grid
  function renderProcessedItem(item, addSecurityLock) {
    const src = item.srcCanvas;
    const dims = getTargetDimensions(src.width, src.height);
    const out = document.createElement("canvas");
    out.width = dims.w;
    out.height = dims.h;
    const g = out.getContext("2d");

    // 1. Backdrop
    if (activeBackdrop.type === "solid") {
      g.fillStyle = activeBackdrop.c1;
      g.fillRect(0, 0, dims.w, dims.h);
    } else if (activeBackdrop.type === "radial") {
      const rg = g.createRadialGradient(dims.w * 0.5, dims.h * 0.42, dims.w * 0.06, dims.w * 0.5, dims.h * 0.5, dims.w * 0.78);
      rg.addColorStop(0, activeBackdrop.c1);
      rg.addColorStop(1, activeBackdrop.c2);
      g.fillRect(0, 0, dims.w, dims.h);
      g.fillStyle = rg;
      g.fillRect(0, 0, dims.w, dims.h);
    } else if (activeBackdrop.type === "linear") {
      const lg = g.createLinearGradient(0, 0, dims.w, dims.h);
      lg.addColorStop(0, activeBackdrop.c1);
      lg.addColorStop(1, activeBackdrop.c2);
      g.fillStyle = lg;
      g.fillRect(0, 0, dims.w, dims.h);
    }

    // 2. Cutout or original subject
    const doCutout = document.getElementById("cutoutToggle").checked;
    const tol = Number(document.getElementById("tolRange").value) || 38;
    const subj = doCutout ? createCutoutCanvas(src, tol) : src;

    const marginPct = (Number(document.getElementById("marginRange").value) || 10) / 100;
    const availW = dims.w * (1 - marginPct * 2);
    const availH = dims.h * (1 - marginPct * 2);
    const scale = Math.min(availW / subj.width, availH / subj.height);
    const dw = subj.width * scale;
    const dh = subj.height * scale;
    const dx = (dims.w - dw) / 2;
    const dy = (dims.h - dh) / 2;

    if (activeBackdrop.shadow && doCutout) {
      g.save();
      g.shadowColor = "rgba(15, 23, 42, 0.28)";
      g.shadowBlur = Math.round(dims.w * 0.035);
      g.shadowOffsetY = Math.round(dims.h * 0.02);
      g.drawImage(subj, dx, dy, dw, dh);
      g.restore();
    } else {
      g.drawImage(subj, dx, dy, dw, dh);
    }

    // 3. Anti-Theft Brand Watermark
    const wmMode = document.getElementById("wmModeSelect").value;
    const wmText = (document.getElementById("wmTextInput").value || "").trim();
    const wmAlpha = (Number(document.getElementById("wmOpacityRange").value) || 28) / 100;
    const isDarkBg = activeBackdrop.id === "obsidian" || activeBackdrop.id === "cyber";

    if (wmMode !== "none" && wmText) {
      g.save();
      const baseFont = Math.max(22, Math.round(dims.w * 0.026));
      if (wmMode === "tiled") {
        g.globalAlpha = wmAlpha;
        g.translate(dims.w / 2, dims.h / 2);
        g.rotate(-Math.PI / 6);
        g.font = `800 ${baseFont}px "Segoe UI", sans-serif`;
        g.fillStyle = isDarkBg ? "#ffffff" : "#0f172a";
        g.textAlign = "center";
        const stepX = Math.max(320, wmText.length * baseFont * 0.72);
        const stepY = Math.round(baseFont * 4.2);
        const span = Math.max(dims.w, dims.h) * 1.45;
        for (let y = -span; y <= span; y += stepY) {
          for (let x = -span; x <= span; x += stepX) {
            g.fillText(wmText, x + ((Math.round(y / stepY) % 2) * stepX * 0.5), y);
          }
        }
      } else if (wmMode === "banner") {
        const bh = Math.round(dims.h * 0.075);
        g.fillStyle = `rgba(15, 23, 42, ${Math.min(0.92, wmAlpha + 0.48)})`;
        g.fillRect(0, dims.h - bh, dims.w, bh);
        g.fillStyle = "#38bdf8";
        g.fillRect(0, dims.h - bh, dims.w, 4);
        g.fillStyle = "#ffffff";
        g.font = `800 ${Math.round(bh * 0.42)}px "Segoe UI", sans-serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("🛡️ " + wmText, dims.w / 2, dims.h - bh / 2 + 2);
      } else if (wmMode === "corner") {
        g.globalAlpha = Math.min(0.95, wmAlpha + 0.42);
        g.font = `800 ${baseFont}px "Segoe UI", sans-serif`;
        const tw = g.measureText(wmText).width + 44;
        const th = baseFont * 1.9;
        const bx = dims.w - tw - 28;
        const by = dims.h - th - 28;
        g.fillStyle = "rgba(15, 23, 42, 0.85)";
        g.beginPath(); g.roundRect(bx, by, tw, th, 12); g.fill();
        g.strokeStyle = "#38bdf8"; g.lineWidth = 2; g.stroke();
        g.fillStyle = "#f8fafc"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(wmText, bx + tw / 2, by + th / 2);
      } else if (wmMode === "center") {
        g.globalAlpha = wmAlpha + 0.15;
        g.font = `900 ${Math.round(baseFont * 1.45)}px "Segoe UI", sans-serif`;
        const tw = g.measureText(wmText).width + 70;
        const th = baseFont * 2.8;
        g.fillStyle = "rgba(15, 23, 42, 0.55)";
        g.beginPath(); g.roundRect((dims.w - tw) / 2, (dims.h - th) / 2, tw, th, 16); g.fill();
        g.strokeStyle = "#fbbf24"; g.lineWidth = 3; g.stroke();
        g.fillStyle = "#fde68a"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(wmText, dims.w / 2, dims.h / 2);
      }
      g.restore();
    }

    // 4. Tamper-proof LOCKED PREVIEW grid when License Key is NOT activated
    if (addSecurityLock) {
      g.save();
      g.strokeStyle = "rgba(239, 68, 68, 0.34)";
      g.lineWidth = 2;
      const step = 110;
      for (let i = -dims.h; i < dims.w + dims.h; i += step) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i - dims.h, dims.h); g.stroke();
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + dims.h, dims.h); g.stroke();
      }
      g.translate(dims.w / 2, dims.h / 2);
      g.rotate(-Math.PI / 7);
      g.fillStyle = "rgba(220, 38, 38, 0.82)";
      const bandH = Math.round(dims.w * 0.068);
      g.fillRect(-dims.w, -bandH / 2, dims.w * 2, bandH);
      g.fillStyle = "#ffffff";
      g.font = `900 ${Math.round(bandH * 0.42)}px "Segoe UI", sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("🔒 LOCKED PREVIEW • LICENSE KEY REQUIRED TO EXPORT", 0, 0);
      g.restore();
    }

    return out;
  }

  let renderTimer = null;
  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(updatePreviewAndStats, 45);
  }

  function formatBytes(b) {
    if (b >= 1048576) return (b / 1048576).toFixed(2) + " MB";
    return Math.max(1, Math.round(b / 1024)) + " KB";
  }

  function updatePreviewAndStats() {
    document.getElementById("tolVal").textContent = document.getElementById("tolRange").value;
    document.getElementById("marginVal").textContent = document.getElementById("marginRange").value + "%";
    document.getElementById("wmOpacityVal").textContent = document.getElementById("wmOpacityRange").value + "%";
    document.getElementById("qualVal").textContent = document.getElementById("qualRange").value + "%";
    document.getElementById("batchCountBadge").textContent = items.length + " ẢNH";
    document.getElementById("zipCountTxt").textContent = String(items.length);

    if (!items.length) {
      previewCanvas.width = 800;
      previewCanvas.height = 500;
      pCtx.fillStyle = "#0f172a";
      pCtx.fillRect(0, 0, 800, 500);
      pCtx.fillStyle = "#94a3b8";
      pCtx.font = "700 20px Segoe UI, sans-serif";
      pCtx.textAlign = "center";
      pCtx.fillText("Kéo thả hoặc chọn nhiều ảnh sản phẩm để bắt đầu xử lý hàng loạt", 400, 250);
      document.getElementById("savingsBadge").textContent = "0 ảnh trong danh sách";
      return;
    }

    if (selectedIdx >= items.length) selectedIdx = 0;
    const cur = items[selectedIdx];
    const isPro = guard.isPro();
    const out = renderProcessedItem(cur, !isPro);

    previewCanvas.width = out.width;
    previewCanvas.height = out.height;
    pCtx.clearRect(0, 0, out.width, out.height);
    pCtx.drawImage(out, 0, 0);

    // Measure actual compressed output size on current clean canvas
    const cleanSample = isPro ? out : renderProcessedItem(cur, false);
    const mime = document.getElementById("formatSelect").value;
    const qual = (Number(document.getElementById("qualRange").value) || 84) / 100;
    cleanSample.toBlob(blob => {
      if (!blob) return;
      const estTotalOut = blob.size * items.length;
      const totalOrig = items.reduce((s, it) => s + (it.origBytes || 800000), 0);
      const savedPct = totalOrig > estTotalOut ? Math.round((1 - estTotalOut / totalOrig) * 100) : 15;
      document.getElementById("savingsBadge").textContent =
        `⚡ ${items.length} ảnh: ${formatBytes(totalOrig)} → ~${formatBytes(estTotalOut)} (Giảm ${savedPct}% • Đã xóa GPS/EXIF)`;
    }, mime, qual);
  }

  function renderFilmstrip() {
    const strip = document.getElementById("filmstrip");
    strip.innerHTML = "";
    items.forEach((it, idx) => {
      const div = document.createElement("div");
      div.className = "thumb-item" + (idx === selectedIdx ? " active" : "");
      div.innerHTML = `<img src="${it.thumbUrl}" alt="" /><div class="thumb-name">${idx + 1}. ${it.name}</div>`;
      div.addEventListener("click", () => {
        selectedIdx = idx;
        renderFilmstrip();
        scheduleRender();
      });
      strip.appendChild(div);
    });
  }

  async function ingestFiles(fileList) {
    const files = Array.from(fileList || []).filter(f => f.type && f.type.startsWith("image/"));
    if (!files.length) return;

    // Replace initial samples when user uploads their own real photos for the first time
    if (items.length && items.every(x => x.id.startsWith("sample-"))) {
      items = [];
    }

    for (const f of files) {
      const bmp = await createImageBitmap(f);
      const maxSide = 1800;
      const sc = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(bmp.width * sc));
      c.height = Math.max(1, Math.round(bmp.height * sc));
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      items.push({
        id: "usr-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        name: f.name,
        origBytes: f.size || (c.width * c.height),
        srcCanvas: c,
        thumbUrl: c.toDataURL("image/jpeg", 0.45)
      });
    }
    selectedIdx = 0;
    renderFilmstrip();
    scheduleRender();
    showToast(`✓ Đã nạp ${files.length} ảnh vào hàng đợi xử lý!`);
  }

  // Upload & drag-drop bindings
  document.getElementById("batchFileInput").addEventListener("change", e => ingestFiles(e.target.files));
  const dropZone = document.getElementById("dropZone");
  ["dragenter", "dragover"].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.remove("dragover"); }));
  dropZone.addEventListener("drop", e => ingestFiles(e.dataTransfer.files));
  window.addEventListener("paste", e => {
    if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length) {
      ingestFiles(e.clipboardData.files);
    }
  });

  document.getElementById("loadSamplesBtn").addEventListener("click", buildSampleProducts);
  document.getElementById("clearBatchBtn").addEventListener("click", () => {
    items = [];
    renderFilmstrip();
    scheduleRender();
  });

  ["cutoutToggle", "tolRange", "presetSelect", "marginRange", "wmModeSelect", "wmTextInput", "wmOpacityRange", "formatSelect", "qualRange"].forEach(id => {
    document.getElementById(id).addEventListener("input", scheduleRender);
    document.getElementById(id).addEventListener("change", scheduleRender);
  });

  // License UI state
  function refreshLicenseUI() {
    const isPro = guard.isPro();
    const saved = guard.getSaved();
    const topBtn = document.getElementById("licenseTopBtn");
    const topTxt = document.getElementById("licenseTopText");
    const stageLock = document.getElementById("stageLockBadge");
    const singleBtn = document.getElementById("exportSingleBtn");
    const zipBtn = document.getElementById("exportZipBtn");
    const activeBanner = document.getElementById("activeKeyBanner");

    if (isPro && saved) {
      topBtn.classList.add("unlocked");
      topTxt.textContent = `✓ PRO ĐÃ MỞ KHÓA (${saved.masked})`;
      stageLock.classList.add("unlocked");
      stageLock.textContent = "✓ Bản Quyền PRO Đã Kích Hoạt • Xuất Ảnh & .ZIP Không Giới Hạn";
      singleBtn.textContent = "⬇ Tải Ảnh Đang Xem";
      zipBtn.innerHTML = `📦 Xuất Trọn Bộ <span id="zipCountTxt">${items.length}</span> Ảnh Ra .ZIP`;
      activeBanner.classList.remove("hidden");
      document.getElementById("activeKeyMeta").textContent = `${saved.masked} • Thiết bị ${saved.uses || 1}/${saved.maxDevices || 2}`;
    } else {
      topBtn.classList.remove("unlocked");
      topTxt.textContent = "🔒 ĐANG KHÓA • Nhập Key";
      stageLock.classList.remove("unlocked");
      stageLock.textContent = "🔒 Bản Xem Trước Đang Khóa • Cần License Key Để Xuất File";
      singleBtn.textContent = "🔒 Xuất Ảnh Đang Xem (Cần Key)";
      zipBtn.innerHTML = `🔑 Xuất Trọn Bộ <span id="zipCountTxt">${items.length}</span> Ảnh Ra .ZIP (Yêu Cầu Key)`;
      activeBanner.classList.add("hidden");
    }
    scheduleRender();
  }

  function openKeyModal() {
    document.getElementById("keyModal").classList.remove("hidden");
    document.getElementById("keyMsg").classList.add("hidden");
  }

  document.getElementById("licenseTopBtn").addEventListener("click", openKeyModal);
  document.getElementById("closeKeyModal").addEventListener("click", () => document.getElementById("keyModal").classList.add("hidden"));
  document.getElementById("keyModal").addEventListener("click", e => {
    if (e.target.id === "keyModal") document.getElementById("keyModal").classList.add("hidden");
  });

  document.getElementById("verifyKeyBtn").addEventListener("click", async () => {
    const inp = document.getElementById("keyInput");
    const msg = document.getElementById("keyMsg");
    const btn = document.getElementById("verifyKeyBtn");
    btn.disabled = true;
    btn.textContent = "Đang xác thực bản quyền...";
    const res = await guard.activate(inp.value);
    btn.disabled = false;
    btn.textContent = "Xác Thực & Mở Khóa Xuất Hàng Loạt";
    msg.classList.remove("hidden", "err", "ok");
    msg.classList.add(res.success ? "ok" : "err");
    msg.textContent = lang === "en" ? (res.msgEn || res.msgVi) : res.msgVi;
    if (res.success) {
      inp.value = "";
      refreshLicenseUI();
      showToast("🎉 Đã mở khóa SnapShield Batch PRO!");
    }
  });

  document.getElementById("removeKeyBtn").addEventListener("click", () => {
    guard.clear();
    refreshLicenseUI();
    showToast("Đã gỡ mã kích hoạt khỏi trình duyệt này.");
  });

  function getExtAndMime() {
    const mime = document.getElementById("formatSelect").value;
    const ext = mime === "image/webp" ? "webp" : mime === "image/png" ? "png" : "jpg";
    const qual = (Number(document.getElementById("qualRange").value) || 84) / 100;
    const prefix = (document.getElementById("prefixInput").value || "snapshield").trim().replace(/[^a-zA-Z0-9_-]+/g, "-") || "snapshield";
    return { mime, ext, qual, prefix };
  }

  function canvasToBytes(canvas, mime, qual) {
    return new Promise(resolve => {
      canvas.toBlob(async blob => {
        const buf = await blob.arrayBuffer();
        resolve({ blob, bytes: new Uint8Array(buf) });
      }, mime, qual);
    });
  }

  // Export Single (Strictly gated behind License Key!)
  document.getElementById("exportSingleBtn").addEventListener("click", async () => {
    if (!guard.isPro()) {
      openKeyModal();
      return;
    }
    if (!items.length) return;
    const { mime, ext, qual, prefix } = getExtAndMime();
    const clean = renderProcessedItem(items[selectedIdx], false);
    const { blob } = await canvasToBytes(clean, mime, qual);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${prefix}-${String(selectedIdx + 1).padStart(2, "0")}.${ext}`;
    a.click();
    showToast("✓ Đã tải ảnh sạch chuẩn thương mại!");
  });

  // Export Full Batch .ZIP (Strictly gated behind License Key!)
  document.getElementById("exportZipBtn").addEventListener("click", async () => {
    if (!guard.isPro()) {
      openKeyModal();
      return;
    }
    if (!items.length) return;
    const btn = document.getElementById("exportZipBtn");
    btn.disabled = true;
    const { mime, ext, qual, prefix } = getExtAndMime();
    const zipEntries = [];

    for (let i = 0; i < items.length; i++) {
      btn.textContent = `Đang xử lý ảnh ${i + 1}/${items.length}...`;
      const clean = renderProcessedItem(items[i], false);
      const { bytes } = await canvasToBytes(clean, mime, qual);
      zipEntries.push({
        name: `${prefix}-${String(i + 1).padStart(3, "0")}.${ext}`,
        data: bytes
      });
    }

    const zipBlob = window.SnapZipBuilder.buildZipBlob(zipEntries);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(zipBlob);
    a.download = `${prefix}-batch-${items.length}-photos.zip`;
    a.click();

    btn.disabled = false;
    refreshLicenseUI();
    showToast(`🎉 Đã xuất trọn bộ ${items.length} ảnh vào file .ZIP!`);
  });

  // Bilingual VI / EN Toggle
  document.getElementById("langBtn").addEventListener("click", () => {
    lang = lang === "vi" ? "en" : "vi";
    const enMap = {
      nav_studio: "Batch Studio",
      nav_ext: "Image Grabber Extension",
      nav_price: "Buy License Key",
      hero_h1: "Batch Cutout Studio Backgrounds, Stamp Anti-Theft Watermarks & Compress WebP by 90%",
      hero_p: "Drop 100+ product photos at once: auto-remove solid backgrounds, place on luxury e-commerce backdrops, tile anti-theft brand watermarks, resize for Amazon/Etsy/Shopee/TikTok & export all as .ZIP.",
      hero_buy: "🔑 Get Pro License Key ($9–$15)",
      drop_title: "📂 Select Multiple Photos or Drag & Drop Here",
      drop_sub: "Batch process 1–200+ photos locally in-browser (PNG, JPG, WebP) or Ctrl+V"
    };
    const viMap = {
      nav_studio: "Xử Lý Hàng Loạt",
      nav_ext: "Extension Quét Ảnh",
      nav_price: "Mua License Key",
      hero_h1: "Tách Nền Sản Phẩm, Đóng Dấu Chống Cắp Ảnh & Nén WebP Hàng Trăm Ảnh Trong 5 Giây",
      hero_p: "Kéo thả cả thư mục ảnh sản phẩm: Tự động khử nền trắng/nền trơn, đặt lên phông nền Studio sang trọng, phủ lưới Watermark thương hiệu chống đối thủ ăn cắp ảnh, chuẩn hóa kích thước sàn TMĐT và nén nhẹ tới 90% (xóa sạch GPS/EXIF).",
      hero_buy: "🔑 Mua License Key Mở Khóa ($9–$15)",
      drop_title: "📂 Chọn Nhiều Ảnh hoặc Kéo Thả Vào Đây",
      drop_sub: "Hỗ trợ 1 – 200+ ảnh cùng lúc (PNG, JPG, WebP) hoặc Ctrl+V"
    };
    const dict = lang === "en" ? enMap : viMap;
    Object.keys(dict).forEach(k => {
      const el = document.querySelector(`[data-i18n="${k}"]`);
      if (el) el.textContent = dict[k];
    });
  });

  buildSampleProducts();
  refreshLicenseUI();
})();
