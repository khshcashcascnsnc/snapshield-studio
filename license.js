// Hệ thống bảo vệ bản quyền SnapShield Batch Studio Pro
// 1. Xác thực trực tiếp qua Gumroad API v2 (giới hạn cứng tối đa 2 thiết bị / Key, tự khóa nếu refund/chargeback)
// 2. Hỗ trợ mã kích hoạt theo thiết bị (SS-WEB-... / SS-ALL-...) khi khách Việt thanh toán trực tiếp qua VietQR

function ssFnvHash32(str, seed) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h.toString(16).toUpperCase().padStart(8, "0");
}

class SnapShieldLicenseGuard {
  constructor(scope = "web") {
    this.scope = scope;
    this.storageKey = `snapshield_license_${scope}_v1`;
    this.deviceIdKey = "snapshield_device_id_v1";
  }

  getConfig() {
    return window.SNAPSHIELD_CONFIG;
  }

  getDeviceId() {
    let id = localStorage.getItem(this.deviceIdKey);
    if (!id) {
      const arr = new Uint8Array(10);
      crypto.getRandomValues(arr);
      id = "SNAP-" + Array.from(arr, b => b.toString(16).padStart(2, "0")).join("").toUpperCase().slice(0, 14);
      localStorage.setItem(this.deviceIdKey, id);
    }
    return id;
  }

  getSaved() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  isPro() {
    const s = this.getSaved();
    return Boolean(s && s.verified === true && s.key);
  }

  clear() {
    localStorage.removeItem(this.storageKey);
  }

  getCandidates() {
    const cfg = this.getConfig();
    const primary = this.scope === "app" ? cfg.appLicense : cfg.webLicense;
    const list = [];
    if (primary) list.push({ type: this.scope, ...primary });
    if (cfg.bundleLicense) list.push({ type: "bundle", ...cfg.bundleLicense });
    return list;
  }

  async verifyGumroad(prod, key, increment) {
    const params = new URLSearchParams();
    if (prod.gumroadProductId) {
      params.append("product_id", prod.gumroadProductId);
    } else {
      params.append("product_permalink", prod.gumroadPermalink);
    }
    params.append("license_key", key.trim());
    params.append("increment_uses_count", increment ? "true" : "false");

    const res = await fetch("https://api.gumroad.com/v2/licenses/verify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString()
    });
    const data = await res.json();
    return { ok: res.ok && data.success === true, data, type: prod.type };
  }

  async activate(rawKey) {
    const key = (rawKey || "").trim();
    if (key.length < 8) {
      return {
        success: false,
        msgVi: "Mã kích hoạt không hợp lệ. Vui lòng kiểm tra lại email Gumroad hoặc tin nhắn Zalo.",
        msgEn: "Invalid license key format. Please check your Gumroad receipt."
      };
    }

    const upper = key.toUpperCase();
    if (upper.startsWith("SS-")) {
      const m = upper.match(/^SS-(WEB|ALL)-([0-9A-F]{8})-([0-9A-F]{8})$/);
      const devId = this.getDeviceId().toUpperCase();
      if (m) {
        const tier = m[1];
        if (this.scope === "app" && tier !== "ALL") {
          return {
            success: false,
            msgVi: "Mã SS-WEB chỉ dành cho Web. Cần gói Combo SS-ALL cho Extension App.",
            msgEn: "Web key cannot activate Extension App. Use All-Access Combo key."
          };
        }
        const payload = `${tier}::${devId}::SS-DIRECT-VN-2026-K5N9`;
        const exp1 = ssFnvHash32(payload, 2166136261);
        const exp2 = ssFnvHash32("S2#" + payload, 374761393);
        if (m[2] === exp1 && m[3] === exp2) {
          const rec = {
            key: upper,
            masked: upper.slice(0, 6) + "••••" + upper.slice(-4),
            verified: true,
            planType: tier === "ALL" ? "bundle" : "web",
            uses: 1,
            maxDevices: 1,
            deviceId: this.getDeviceId(),
            activatedAt: new Date().toISOString()
          };
          localStorage.setItem(this.storageKey, JSON.stringify(rec));
          return {
            success: true,
            record: rec,
            msgVi: "Đã mở khóa SnapShield Batch Studio PRO theo thiết bị thành công!",
            msgEn: "SnapShield Batch Studio PRO unlocked for this device!"
          };
        }
      }
      return {
        success: false,
        msgVi: "Mã Key này đã bị khóa cứng theo Device ID khác — không thể dùng trên máy này!",
        msgEn: "Device ID mismatch. This key is locked to another computer."
      };
    }

    const maxDev = this.getConfig().maxDevicesPerKey || 2;
    const saved = this.getSaved();
    const sameDev = saved && saved.key === key && saved.deviceId === this.getDeviceId();

    for (const prod of this.getCandidates()) {
      try {
        const res = await this.verifyGumroad(prod, key, !sameDev);
        if (res.ok) {
          const p = res.data.purchase || {};
          if (p.refunded || p.chargebacked) {
            this.clear();
            return {
              success: false,
              msgVi: "Mã Key này đã hoàn tiền nên đã bị hệ thống khóa tự động.",
              msgEn: "This license key was refunded and has been revoked."
            };
          }
          const uses = Number(res.data.uses || 1);
          if (uses > maxDev) {
            this.clear();
            return {
              success: false,
              msgVi: `Phát hiện vượt giới hạn thiết bị (${uses}/${maxDev} máy)! Tự động chặn chia sẻ lậu.`,
              msgEn: `Device limit exceeded (${uses}/${maxDev} devices)! Unauthorized sharing blocked.`
            };
          }
          const rec = {
            key,
            masked: key.slice(0, 4) + "••••" + key.slice(-4),
            verified: true,
            planType: res.type,
            uses,
            maxDevices: maxDev,
            deviceId: this.getDeviceId(),
            activatedAt: new Date().toISOString()
          };
          localStorage.setItem(this.storageKey, JSON.stringify(rec));
          return {
            success: true,
            record: rec,
            msgVi: `Mở khóa SnapShield PRO thành công! (Thiết bị ${uses}/${maxDev})`,
            msgEn: `SnapShield PRO activated! (Device ${uses}/${maxDev})`
          };
        }
      } catch {
        // try next SKU
      }
    }

    return {
      success: false,
      msgVi: "Mã License Key không tồn tại hoặc không thuộc phiên bản này.",
      msgEn: "License key not found. Please purchase an official License Key first."
    };
  }
}

window.SnapShieldLicenseGuard = SnapShieldLicenseGuard;
