// Vietcombank VietQR Direct Payment Modal — SnapShield Batch Studio Pro
(function () {
  const BANK_ID = "VCB";
  const BANK_NAME = "Vietcombank (VCB)";
  const ACC_NO = "1028768626";
  const ACC_NAME = "NGUYEN TAN THIEN";
  const ZALO_PHONE = "0348808250";
  const DEVICE_KEY = "snapshield_device_id_v1";

  const PACKS = {
    combo: {
      id: "combo",
      fullTitle: "SnapShield Combo Master Key (Web + Extension App)",
      amount: 299000,
      amountText: "299.000đ",
      memo: "SNAPSHIELD COMBO"
    },
    web: {
      id: "web",
      fullTitle: "SnapShield Web Batch Studio Pro Key",
      amount: 199000,
      amountText: "199.000đ",
      memo: "SNAPSHIELD WEB"
    },
    app: {
      id: "app",
      fullTitle: "SnapShield Browser Image Grabber Extension Key",
      amount: 199000,
      amountText: "199.000đ",
      memo: "SNAPSHIELD APP"
    }
  };

  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      const arr = new Uint8Array(10);
      crypto.getRandomValues(arr);
      id = "SNAP-" + Array.from(arr, b => b.toString(16).padStart(2, "0")).join("").toUpperCase().slice(0, 14);
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  }

  function injectStyles() {
    if (document.getElementById("vqr-styles")) return;
    const style = document.createElement("style");
    style.id = "vqr-styles";
    style.textContent = `
      .btn-vqr {
        background: linear-gradient(135deg, #059669, #10b981) !important;
        color: #ffffff !important;
        border: 1px solid rgba(110, 231, 183, 0.5) !important;
        box-shadow: 0 8px 24px rgba(16, 185, 129, 0.28) !important;
        cursor: pointer;
        padding: 12px 20px;
        border-radius: 10px;
        font-weight: 700;
        font-size: 0.92rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }
      .btn-vqr:hover { filter: brightness(1.08); transform: translateY(-1px); }
      .btn-vqr-outline {
        width: 100%;
        margin-top: 8px;
        padding: 10px 14px;
        border-radius: 10px;
        background: rgba(16, 185, 129, 0.14);
        border: 1px solid rgba(16, 185, 129, 0.45);
        color: #6ee7b7;
        font-weight: 700;
        font-size: 0.85rem;
        cursor: pointer;
        transition: all 0.16s;
      }
      .btn-vqr-outline:hover { background: rgba(16, 185, 129, 0.24); color: #fff; }
      .vqr-fab {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 990;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 12px 18px;
        border-radius: 999px;
        background: linear-gradient(135deg, #059669, #10b981);
        color: #fff;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        font-weight: 800;
        font-size: 0.88rem;
        border: 1px solid rgba(167, 243, 208, 0.65);
        box-shadow: 0 12px 32px rgba(16, 185, 129, 0.42);
        cursor: pointer;
      }
      .vqr-backdrop {
        position: fixed; inset: 0; z-index: 10000;
        background: rgba(4, 7, 14, 0.82); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .vqr-backdrop.vqr-hidden { display: none !important; }
      .vqr-dialog {
        width: 100%; max-width: 720px; max-height: 92vh; overflow-y: auto;
        background: #0f172a; border: 1px solid rgba(16, 185, 129, 0.45);
        border-radius: 20px; padding: 24px; color: #f8fafc;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
      }
      .vqr-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
      .vqr-head h3 { margin: 0; font-size: 1.2rem; color: #fff; }
      .vqr-sub { margin: 4px 0 0; font-size: 0.84rem; color: #94a3b8; }
      .vqr-close {
        background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16);
        color: #e2e8f0; width: 34px; height: 34px; border-radius: 10px; cursor: pointer; font-weight: 700;
      }
      .vqr-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
      .vqr-tab {
        flex: 1; min-width: 130px; padding: 9px 10px; border-radius: 10px;
        background: rgba(30, 41, 59, 0.8); border: 1px solid rgba(148, 163, 184, 0.25);
        color: #cbd5e1; font-weight: 700; font-size: 0.8rem; cursor: pointer; text-align: center;
      }
      .vqr-tab.active { background: rgba(16, 185, 129, 0.2); border-color: #10b981; color: #6ee7b7; }
      .vqr-grid { display: grid; grid-template-columns: 270px 1fr; gap: 20px; align-items: start; }
      .vqr-qr-box { background: #fff; border-radius: 16px; padding: 12px; text-align: center; }
      .vqr-qr-box img { width: 100%; height: auto; display: block; border-radius: 8px; }
      .vqr-qr-note { margin-top: 8px; font-size: 0.74rem; color: #0f172a; font-weight: 700; }
      .vqr-info-card {
        background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(148, 163, 184, 0.22);
        border-radius: 14px; padding: 14px;
      }
      .vqr-pack-title { font-size: 0.95rem; font-weight: 800; color: #38bdf8; margin-bottom: 10px; }
      .vqr-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 8px 0; border-bottom: 1px solid rgba(148, 163, 184, 0.14); font-size: 0.86rem;
      }
      .vqr-row:last-child { border-bottom: none; }
      .vqr-lbl { color: #94a3b8; }
      .vqr-val { color: #f8fafc; font-weight: 700; font-family: Consolas, monospace; font-size: 0.86rem; }
      .vqr-val-amt { color: #34d399; font-weight: 900; font-size: 1.05rem; }
      .vqr-copy {
        background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(16, 185, 129, 0.4);
        color: #6ee7b7; border-radius: 7px; padding: 4px 9px; font-size: 0.74rem; font-weight: 700; cursor: pointer; margin-left: 6px;
      }
      .vqr-guide {
        margin-top: 12px; padding: 11px 13px; border-radius: 12px;
        background: rgba(14, 165, 233, 0.14); border: 1px solid rgba(56, 189, 248, 0.35);
        font-size: 0.81rem; color: #e0f2fe; line-height: 1.48;
      }
      .vqr-zalo-btn {
        display: flex; align-items: center; justify-content: center; gap: 8px;
        width: 100%; margin-top: 12px; padding: 12px 16px; border-radius: 12px;
        background: linear-gradient(135deg, #0068ff, #0284c7); color: #fff !important;
        text-decoration: none; font-weight: 800; font-size: 0.9rem;
      }
      @media (max-width: 640px) { .vqr-grid { grid-template-columns: 1fr; } .vqr-qr-box { max-width: 260px; margin: 0 auto; } }
    `;
    document.head.appendChild(style);
  }

  function buildQrUrl(pack) {
    return (
      `https://img.vietqr.io/image/${BANK_ID}-${ACC_NO}-compact2.png` +
      `?amount=${pack.amount}&addInfo=${encodeURIComponent(pack.memo)}&accountName=${encodeURIComponent(ACC_NAME)}`
    );
  }

  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      const old = btn.textContent;
      btn.textContent = "✓ Đã copy";
      setTimeout(() => { btn.textContent = old; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      done();
    }
  }

  let backdrop = null;
  let currentPackId = "combo";

  function renderPack(packId) {
    const pack = PACKS[packId] || PACKS.combo;
    currentPackId = pack.id;
    const devId = getDeviceId();
    backdrop.querySelectorAll(".vqr-tab").forEach(b => b.classList.toggle("active", b.dataset.pack === pack.id));
    backdrop.querySelector("#vqrImage").src = buildQrUrl(pack);
    backdrop.querySelector("#vqrPackTitle").textContent = pack.fullTitle;
    backdrop.querySelector("#vqrAmount").textContent = pack.amountText;
    backdrop.querySelector("#vqrMemo").textContent = pack.memo;
    backdrop.querySelector("#vqrCopyMemo").dataset.copy = pack.memo;
    backdrop.querySelector("#vqrDeviceId").textContent = devId;
    backdrop.querySelector("#vqrCopyDevice").dataset.copy = devId;
  }

  function ensureModal() {
    if (backdrop) return;
    injectStyles();
    backdrop = document.createElement("div");
    backdrop.id = "vietqrModal";
    backdrop.className = "vqr-backdrop vqr-hidden";
    backdrop.innerHTML = `
      <div class="vqr-dialog">
        <div class="vqr-head">
          <div>
            <h3>🇻🇳 Thanh toán nhanh qua VietQR (Vietcombank)</h3>
            <p class="vqr-sub">Quét bằng App Ngân hàng / MoMo / ZaloPay — tự động điền đúng số tiền & nội dung</p>
          </div>
          <button type="button" class="vqr-close" id="vqrCloseBtn">✕</button>
        </div>
        <div class="vqr-tabs">
          <button type="button" class="vqr-tab" data-pack="combo">Combo Web + App<br>299.000đ</button>
          <button type="button" class="vqr-tab" data-pack="web">Key Web Studio<br>199.000đ</button>
          <button type="button" class="vqr-tab" data-pack="app">Key Extension App<br>199.000đ</button>
        </div>
        <div class="vqr-grid">
          <div class="vqr-qr-box">
            <img id="vqrImage" src="" alt="Mã VietQR Vietcombank" />
            <div class="vqr-qr-note">Vietcombank • ${ACC_NO}<br>${ACC_NAME}</div>
          </div>
          <div>
            <div class="vqr-info-card">
              <div class="vqr-pack-title" id="vqrPackTitle"></div>
              <div class="vqr-row"><span class="vqr-lbl">Ngân hàng</span><span class="vqr-val">${BANK_NAME}</span></div>
              <div class="vqr-row"><span class="vqr-lbl">Số tài khoản</span><span><span class="vqr-val">${ACC_NO}</span><button type="button" class="vqr-copy" data-copy="${ACC_NO}">Copy</button></span></div>
              <div class="vqr-row"><span class="vqr-lbl">Chủ tài khoản</span><span class="vqr-val">${ACC_NAME}</span></div>
              <div class="vqr-row"><span class="vqr-lbl">Số tiền</span><span class="vqr-val-amt" id="vqrAmount"></span></div>
              <div class="vqr-row"><span class="vqr-lbl">Nội dung CK</span><span><span class="vqr-val" id="vqrMemo"></span><button type="button" class="vqr-copy" id="vqrCopyMemo" data-copy="">Copy</button></span></div>
              <div class="vqr-row"><span class="vqr-lbl">Mã thiết bị (Device ID)</span><span><span class="vqr-val" id="vqrDeviceId"></span><button type="button" class="vqr-copy" id="vqrCopyDevice" data-copy="">Copy</button></span></div>
            </div>
            <div class="vqr-guide">
              ⚡ <strong>Gửi ảnh chuyển khoản + Mã Thiết Bị (Device ID)</strong> qua Zalo <strong>${ZALO_PHONE}</strong> để nhận Mã Kích Hoạt SnapShield Pro mở khóa xuất hàng loạt ngay lập tức.
            </div>
            <a class="vqr-zalo-btn" href="https://zalo.me/${ZALO_PHONE}" target="_blank" rel="noopener">
              💬 Gửi ảnh CK qua Zalo (${ZALO_PHONE}) nhận Key ngay
            </a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.querySelector("#vqrCloseBtn").addEventListener("click", () => backdrop.classList.add("vqr-hidden"));
    backdrop.addEventListener("click", e => { if (e.target === backdrop) backdrop.classList.add("vqr-hidden"); });
    backdrop.querySelectorAll(".vqr-tab").forEach(b => b.addEventListener("click", () => renderPack(b.dataset.pack)));
    backdrop.querySelectorAll(".vqr-copy").forEach(b => b.addEventListener("click", () => copyText(b.dataset.copy || "", b)));
  }

  function openModal(packId) {
    ensureModal();
    renderPack(packId || currentPackId || "combo");
    backdrop.classList.remove("vqr-hidden");
  }

  function init() {
    injectStyles();
    document.addEventListener("click", e => {
      const t = e.target.closest("[data-vietqr-pack]");
      if (t) { e.preventDefault(); openModal(t.getAttribute("data-vietqr-pack") || "combo"); }
    });
    if (!document.getElementById("vqrFabBtn")) {
      const fab = document.createElement("button");
      fab.id = "vqrFabBtn";
      fab.type = "button";
      fab.className = "vqr-fab";
      fab.setAttribute("data-vietqr-pack", "combo");
      fab.textContent = "🇻🇳 Quét QR Vietcombank";
      document.body.appendChild(fab);
    }
  }

  window.openVietQR = openModal;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
