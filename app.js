(() => {
  const dict = window.SITE_LANG || { id: {}, en: {} };
  const STORAGE_THEME = "kertosari-theme";
  const STORAGE_LANG = "kertosari-lang";

  const ICONS = {
    pin: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>`,
    image: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 16-5-5-4 4-2-2-7 6"/></svg>`,
    whatsapp: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/></svg>`,
    external: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  };

  const DEFAULT_PROFIL_TEMPLATES = {
    id: "Desa Kertosari terletak di Kecamatan Singorojo, Kabupaten Kendal, Jawa Tengah, dengan luas daerah mencapai {luas} km². Secara administratif, wilayah desa ini terbagi ke dalam {dusun} dusun yang mencakup {rw} RW dan {rt} RT. Desa Kertosari dihuni oleh {jiwa} jiwa{catatan_jiwa}.",
    en: "Kertosari Village is located in Singorojo District, Kendal Regency, Central Java, covering an area of {luas} km². Administratively, the village is divided into {dusun} hamlets encompassing {rw} community units (RW) and {rt} neighborhood units (RT). Kertosari Village is home to {jiwa} residents{catatan_jiwa}.",
  };

  const statNumEls = document.querySelectorAll(".stat-num[data-count]");
  const statLuasEl = document.getElementById("statLuas") || statNumEls[0] || null;
  const statDusunEl = document.getElementById("statDusun") || statNumEls[1] || null;
  const statRwEl = document.getElementById("statRw") || statNumEls[2] || null;
  const statRtEl = document.getElementById("statRt") || statNumEls[3] || null;
  const statJiwaEl = document.getElementById("statJiwa") || statNumEls[4] || null;
  const initialSourceLinkEl = document.querySelector(".stats-source a");

  function readInitialNum(el, fallback, attr = "count") {
    if (!el) return fallback;
    const raw = el.dataset?.[attr];
    if (raw === undefined || raw === "") return fallback;
    const num = Number(raw);
    return Number.isFinite(num) ? num : fallback;
  }

  const defaultProfil = {
    luas: readInitialNum(statLuasEl, 13.55),
    luasDecimals: readInitialNum(statLuasEl, 2, "decimals"),
    dusun: readInitialNum(statDusunEl, 6),
    rw: readInitialNum(statRwEl, 14),
    rt: readInitialNum(statRtEl, 66),
    jiwa: readInitialNum(statJiwaEl, 11266),
    terbanyak: true,
    sumberNama: (
      initialSourceLinkEl?.textContent ||
      dict.id?.statSourceLink ||
      "Kecamatan Singorojo Dalam Angka 2026 (BPS Kabupaten Kendal)"
    ).trim(),
    sumberNamaEn: (dict.en?.statSourceLink || "").trim(),
    sumberLink: (initialSourceLinkEl?.getAttribute("href") || "").trim(),
  };

  const state = {
    lang: "id",
    theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
    enableEnglish: false,
    profil: { ...defaultProfil },
    potensi: [],
    umkm: [],
    potensiStatus: "loading",
    umkmStatus: "loading",
    potensiQuery: "",
    umkmQuery: "",
    umkmCategory: "__all__",
    statsAnimated: false,
    statsAnimating: false,
    activeModal: null,
    lastTrigger: null,
    modalCloseTimer: null,
    toastTimer: null,
  };

  const els = {
    scrollProgress: document.getElementById("scrollProgress"),
    header: document.getElementById("siteHeader"),
    nav: document.getElementById("siteNav"),
    navLinks: document.querySelectorAll(".nav-link[data-section]"),
    menuToggle: document.getElementById("menuToggle"),
    themeToggle: document.getElementById("themeToggle"),
    langSwitch: document.getElementById("langSwitch"),
    langButtons: document.querySelectorAll(".lang-btn"),
    profilDescription:
      document.getElementById("profilDescription") ||
      document.querySelector(".profil-description"),
    statsGrid: document.getElementById("statsGrid"),
    statNums: statNumEls,
    statLuas: statLuasEl,
    statDusun: statDusunEl,
    statRw: statRwEl,
    statRt: statRtEl,
    statJiwa: statJiwaEl,
    statJiwaLabel:
      document.getElementById("statJiwaLabel") ||
      document.querySelector('[data-i18n="statJiwaLabel"]'),
    statsSource:
      document.getElementById("statsSource") ||
      document.querySelector(".stats-source"),
    potensiCount: document.getElementById("potensiCount"),
    umkmCount: document.getElementById("umkmCount"),
    potensiSearch: document.getElementById("potensiSearch"),
    potensiSearchClear: document.getElementById("potensiSearchClear"),
    umkmSearch: document.getElementById("umkmSearch"),
    umkmSearchClear: document.getElementById("umkmSearchClear"),
    umkmCategories: document.getElementById("umkmCategories"),
    potensiContainer: document.getElementById("potensiContainer"),
    umkmContainer: document.getElementById("umkmContainer"),
    footerYear: document.getElementById("footerYear"),
    modal: document.getElementById("detailModal"),
    modalClose: document.getElementById("modalClose"),
    modalMedia: document.getElementById("modalMedia"),
    modalBadge: document.getElementById("modalBadge"),
    modalTitle: document.getElementById("modalTitle"),
    modalMeta: document.getElementById("modalMeta"),
    modalDescription: document.getElementById("modalDescription"),
    modalActions: document.getElementById("modalActions"),
    modalWaBtn: document.getElementById("modalWaBtn"),
    modalMapsBtn: document.getElementById("modalMapsBtn"),
    backToTop: document.getElementById("backToTop"),
    toast: document.getElementById("toast"),
  };

  function t(key) {
    const enVal = state.lang === "en" ? (dict.en?.[key] || "").trim() : "";
    if (enVal) return enVal;
    return dict.id?.[key] || "";
  }

  function localizedField(row, baseKey, enKey) {
    if (state.lang === "en" && enKey) {
      const enVal = (row[enKey] || "").trim();
      if (enVal) return enVal;
    }
    return (row[baseKey] || "").trim();
  }

  function formatNumber(value, decimals = 0) {
    const locale = state.lang === "en" ? "en-US" : "id-ID";
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  }

  function setStatEl(el, value, decimals = 0) {
    if (!el || !Number.isFinite(value)) return;
    el.dataset.count = String(value);
    el.dataset.decimals = String(decimals);
    if (!state.statsAnimating) {
      el.textContent = formatNumber(value, decimals);
    }
  }

  function renderProfilParagraph() {
    if (!els.profilDescription) return;
    const p = state.profil;
    const rawTemplate = t("profilDesc");
    const template =
      rawTemplate && rawTemplate.includes("{luas}")
        ? rawTemplate
        : DEFAULT_PROFIL_TEMPLATES[state.lang] || DEFAULT_PROFIL_TEMPLATES.id;

    const catatanJiwa = p.terbanyak
      ? state.lang === "en"
        ? " and is recorded as the most populous village in Singorojo District"
        : " dan tercatat sebagai desa dengan jumlah penduduk terbanyak di Kecamatan Singorojo"
      : "";

    els.profilDescription.textContent = template
      .replaceAll("{luas}", formatNumber(p.luas, p.luasDecimals))
      .replaceAll("{dusun}", formatNumber(p.dusun, 0))
      .replaceAll("{rw}", formatNumber(p.rw, 0))
      .replaceAll("{rt}", formatNumber(p.rt, 0))
      .replaceAll("{jiwa}", formatNumber(p.jiwa, 0))
      .replaceAll("{catatan_jiwa}", catatanJiwa);
  }

  function renderProfilSource() {
    const container = els.statsSource;
    if (!container) return;

    const p = state.profil;
    const prefix =
      t("statSourcePrefix") || (state.lang === "en" ? "Source:" : "Sumber:");
    const label =
      state.lang === "en" && p.sumberNamaEn ? p.sumberNamaEn : p.sumberNama;

    if (!label) {
      container.hidden = true;
      return;
    }

    container.hidden = false;
    container.innerHTML = "";

    const prefixEl = document.createElement("span");
    prefixEl.textContent = prefix;
    container.append(prefixEl, document.createTextNode(" "));

    if (isValidHttpUrl(p.sumberLink)) {
      const linkEl = document.createElement("a");
      linkEl.href = cleanCell(p.sumberLink);
      linkEl.target = "_blank";
      linkEl.rel = "noopener noreferrer";
      linkEl.textContent = label;
      container.appendChild(linkEl);
    } else {
      const textEl = document.createElement("span");
      textEl.textContent = label;
      container.appendChild(textEl);
    }
  }

  function renderProfil() {
    const p = state.profil;
    setStatEl(els.statLuas, p.luas, p.luasDecimals);
    setStatEl(els.statDusun, p.dusun, 0);
    setStatEl(els.statRw, p.rw, 0);
    setStatEl(els.statRt, p.rt, 0);
    setStatEl(els.statJiwa, p.jiwa, 0);

    if (els.statJiwaLabel) {
      els.statJiwaLabel.textContent = p.terbanyak
        ? t("statJiwaLabelMost") ||
          (state.lang === "en"
            ? "Residents (Most in Singorojo)"
            : "Jiwa (Terbanyak di Singorojo)")
        : t("statJiwaLabelBase") ||
          (state.lang === "en" ? "Residents" : "Jiwa");
    }

    renderProfilParagraph();
    renderProfilSource();
  }

  function updateFormattedStats() {
    els.statNums.forEach((el) => {
      const target = Number(el.dataset.count);
      const decimals = Number(el.dataset.decimals || 0);
      if (Number.isFinite(target)) {
        el.textContent = formatNumber(target, decimals);
      }
    });
  }

  function animateStatsCountUp() {
    if (state.statsAnimated) return;
    state.statsAnimated = true;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      updateFormattedStats();
      return;
    }

    state.statsAnimating = true;
    const duration = 950;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      els.statNums.forEach((el) => {
        const target = Number(el.dataset.count);
        const decimals = Number(el.dataset.decimals || 0);
        if (Number.isFinite(target)) {
          el.textContent = formatNumber(target * eased, decimals);
        }
      });
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        state.statsAnimating = false;
        updateFormattedStats();
      }
    }

    requestAnimationFrame(step);
  }

  function updateThemeButtonLabel() {
    const label = state.theme === "dark" ? t("themeToLight") : t("themeToDark");
    els.themeToggle.setAttribute("aria-label", label);
    els.themeToggle.setAttribute("title", label);
  }

  function setTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = state.theme;
    try {
      localStorage.setItem(STORAGE_THEME, state.theme);
    } catch {}
    updateThemeButtonLabel();
  }

  function applyStaticTranslations() {
    document.documentElement.lang = state.lang;
    const title = t("pageTitle");
    if (title) document.title = title;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = t(el.dataset.i18n);
      if (val) el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const val = t(el.dataset.i18nAria);
      if (val) el.setAttribute("aria-label", val);
    });

    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const val = t(el.dataset.i18nTitle);
      if (val) el.setAttribute("title", val);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = t(el.dataset.i18nPlaceholder);
      if (val) el.setAttribute("placeholder", val);
    });

    els.langButtons.forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    updateThemeButtonLabel();
    renderProfil();
  }

  function setLanguage(lang, syncUrl = true) {
    const nextLang = state.enableEnglish && lang === "en" ? "en" : "id";
    state.lang = nextLang;

    if (state.enableEnglish) {
      try {
        localStorage.setItem(STORAGE_LANG, nextLang);
      } catch {}
    }

    if (syncUrl && window.history?.replaceState) {
      const url = new URL(window.location.href);
      if (nextLang === "en") {
        url.searchParams.set("lang", "en");
      } else {
        url.searchParams.delete("lang");
      }
      window.history.replaceState({}, "", url.toString());
    }

    applyStaticTranslations();
    renderUmkmCategories();
    renderPotensi();
    renderUmkm();

    if (state.activeModal) {
      populateModal(state.activeModal.type, state.activeModal.item);
    }
  }

  function showToast(message) {
    clearTimeout(state.toastTimer);
    els.toast.textContent = message;
    els.toast.hidden = false;
    requestAnimationFrame(() => els.toast.classList.add("is-open"));
    state.toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-open");
      state.toastTimer = setTimeout(() => {
        els.toast.hidden = true;
      }, 240);
    }, 2400);
  }

  async function copyAddress() {
    const address = t("footerAddress");
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(address);
      } else {
        const temp = document.createElement("textarea");
        temp.value = address;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
      }
      showToast(t("copySuccess"));
    } catch {
      showToast(t("copyError"));
    }
  }

  function cleanCell(raw) {
    return String(raw || "")
      .replace(/\u00A0/g, " ")
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .trim();
  }

  // RFC-4180 CSV parser (aman untuk koma, tanda kutip ganda, & multiline sel)
  function parseCsv(text) {
    const clean = text.replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const next = clean[i + 1];

      if (inQuotes) {
        if (ch === '"') {
          if (next === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field);
        field = "";
      } else if (ch === "\r") {
        if (next === "\n") i++;
        row.push(field);
        rows.push(row);
        field = "";
        row = [];
      } else if (ch === "\n") {
        row.push(field);
        rows.push(row);
        field = "";
        row = [];
      } else {
        field += ch;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    const nonEmptyRows = rows.filter((r) => r.some((cell) => cleanCell(cell) !== ""));
    if (nonEmptyRows.length < 2) return [];

    const headers = nonEmptyRows[0].map((h) => cleanCell(h).toLowerCase());
    return nonEmptyRows.slice(1).map((cols) => {
      const obj = {};
      headers.forEach((header, idx) => {
        if (header) obj[header] = cleanCell(cols[idx]);
      });
      return obj;
    });
  }

  function isTampil(row) {
    return cleanCell(row.status).toLowerCase() === "tampil";
  }

  function hasText(raw) {
    const val = cleanCell(raw);
    return val !== "" && val !== "-";
  }

  function isValidHttpUrl(raw) {
    if (!raw) return false;
    try {
      const parsed = new URL(cleanCell(raw));
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  function parseDecimalNumber(raw) {
    if (!hasText(raw)) return null;
    let str = cleanCell(raw)
      .replace(/\s*(km²|km2)$/i, "")
      .replace(/\s+/g, "");
    if (!str) return null;

    const lastComma = str.lastIndexOf(",");
    const lastDot = str.lastIndexOf(".");

    if (lastComma !== -1 && lastDot !== -1) {
      if (lastComma > lastDot) {
        str = str.replace(/\./g, "").replace(",", ".");
      } else {
        str = str.replace(/,/g, "");
      }
    } else if (lastComma !== -1) {
      str = str.replace(/,/g, ".");
    }

    if (!/^\d+(\.\d+)?$/.test(str)) return null;
    const value = Number(str);
    if (!Number.isFinite(value) || value < 0) return null;

    const decPart = str.split(".")[1] || "";
    return { value, decimals: Math.min(decPart.length, 4) };
  }

  function parseIntegerNumber(raw) {
    if (!hasText(raw)) return null;
    const str = cleanCell(raw)
      .replace(/\s*(jiwa|orang|penduduk|dusun|rw|rt)$/i, "")
      .replace(/\s+/g, "");
    if (!str) return null;

    if (/^\d+$/.test(str)) {
      const value = Number(str);
      return Number.isSafeInteger(value) && value >= 0 ? value : null;
    }

    // Aman bila admin terlanjur mengetik pemisah ribuan (mis. 11.266 atau 11,266)
    if (/^\d{1,3}([.,]\d{3})+$/.test(str)) {
      const value = Number(str.replace(/[.,]/g, ""));
      return Number.isSafeInteger(value) && value >= 0 ? value : null;
    }

    return null;
  }

  function parseYesNo(raw) {
    const val = cleanCell(raw).toLowerCase();
    if (["ya", "yes", "true", "1", "iya"].includes(val)) return true;
    if (["tidak", "no", "false", "0", "bukan", "nggak", "enggak"].includes(val)) {
      return false;
    }
    return null;
  }

  function applyProfilRow(row) {
    if (!row || typeof row !== "object") return;
    const next = { ...state.profil };

    const luas = parseDecimalNumber(row.luas_km2);
    if (luas) {
      next.luas = luas.value;
      next.luasDecimals = luas.decimals;
    } else if (hasText(row.luas_km2)) {
      console.warn(`[Profil] Nilai Luas_km2 tidak valid: "${row.luas_km2}"`);
    }

    const dusun = parseIntegerNumber(row.jumlah_dusun);
    if (dusun !== null) {
      next.dusun = dusun;
    } else if (hasText(row.jumlah_dusun)) {
      console.warn(`[Profil] Nilai Jumlah_Dusun tidak valid: "${row.jumlah_dusun}"`);
    }

    const rw = parseIntegerNumber(row.jumlah_rw);
    if (rw !== null) {
      next.rw = rw;
    } else if (hasText(row.jumlah_rw)) {
      console.warn(`[Profil] Nilai Jumlah_RW tidak valid: "${row.jumlah_rw}"`);
    }

    const rt = parseIntegerNumber(row.jumlah_rt);
    if (rt !== null) {
      next.rt = rt;
    } else if (hasText(row.jumlah_rt)) {
      console.warn(`[Profil] Nilai Jumlah_RT tidak valid: "${row.jumlah_rt}"`);
    }

    const jiwa = parseIntegerNumber(row.jumlah_jiwa);
    if (jiwa !== null) {
      next.jiwa = jiwa;
    } else if (hasText(row.jumlah_jiwa)) {
      console.warn(`[Profil] Nilai Jumlah_Jiwa tidak valid: "${row.jumlah_jiwa}"`);
    }

    const terbanyak = parseYesNo(row.terbanyak_di_singorojo);
    if (terbanyak !== null) {
      next.terbanyak = terbanyak;
    } else if (hasText(row.terbanyak_di_singorojo)) {
      console.warn(
        `[Profil] Nilai Terbanyak_Di_Singorojo tidak dikenali (gunakan Ya/Tidak): "${row.terbanyak_di_singorojo}"`
      );
    }

    if (hasText(row.sumber_nama)) {
      next.sumberNama = cleanCell(row.sumber_nama);
      next.sumberNamaEn = hasText(row.sumber_nama_en)
        ? cleanCell(row.sumber_nama_en)
        : "";
      next.sumberLink = isValidHttpUrl(row.sumber_link)
        ? cleanCell(row.sumber_link)
        : "";
    } else {
      if (hasText(row.sumber_nama_en)) {
        next.sumberNamaEn = cleanCell(row.sumber_nama_en);
      }
      if (isValidHttpUrl(row.sumber_link)) {
        next.sumberLink = cleanCell(row.sumber_link);
      } else if (
        Object.prototype.hasOwnProperty.call(row, "sumber_link") &&
        !hasText(row.sumber_link)
      ) {
        next.sumberLink = "";
      }
    }

    state.profil = next;
    renderProfil();
  }

  function toDriveThumbnail(rawUrl) {
    const trimmed = cleanCell(rawUrl);
    if (!isValidHttpUrl(trimmed)) return "";

    try {
      const parsed = new URL(trimmed);
      const isDrive =
        parsed.hostname.includes("drive.google.com") ||
        parsed.hostname.includes("docs.google.com");

      if (isDrive) {
        const idFromParam = parsed.searchParams.get("id");
        if (idFromParam) {
          return `https://drive.google.com/thumbnail?id=${encodeURIComponent(idFromParam)}&sz=w800`;
        }
        const match =
          parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
          parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
          return `https://drive.google.com/thumbnail?id=${encodeURIComponent(match[1])}&sz=w800`;
        }
      }
      return trimmed;
    } catch {
      return "";
    }
  }

  function formatWaNumber(raw) {
    let digits = cleanCell(raw).replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) {
      digits = "62" + digits.slice(1);
    } else if (digits.startsWith("8")) {
      digits = "62" + digits;
    }
    return digits.length >= 9 ? digits : "";
  }

  // Validasi Potensi: Status = Tampil (Arsip/kosong tidak tampil).
  // Wajib: Nama_Potensi & Deskripsi_Singkat (sisanya opsional).
  function isValidPotensiRow(row) {
    if (!isTampil(row)) return false;

    const missing = [];
    if (!hasText(row.nama_potensi)) missing.push("Nama_Potensi");
    if (!hasText(row.deskripsi_singkat)) missing.push("Deskripsi_Singkat");

    if (missing.length > 0) {
      console.warn(
        `[Potensi] Baris "${cleanCell(row.nama_potensi) || "(tanpa nama)"}" (Status=Tampil) dilewati — kolom wajib kosong: ${missing.join(", ")}`
      );
      return false;
    }
    return true;
  }

  // Validasi UMKM: Status = Tampil (Arsip/kosong tidak tampil).
  // Wajib: Nama_UMKM, Kategori, Dusun_Alamat, Deskripsi_Produk, & Kategori_EN (sisanya opsional).
  function isValidUmkmRow(row) {
    if (!isTampil(row)) return false;

    const missing = [];
    if (!hasText(row.nama_umkm)) missing.push("Nama_UMKM");
    if (!hasText(row.kategori)) missing.push("Kategori");
    if (!hasText(row.dusun_alamat)) missing.push("Dusun_Alamat");
    if (!hasText(row.deskripsi_produk)) missing.push("Deskripsi_Produk");
    if (!hasText(row.kategori_en)) missing.push("Kategori_EN");

    if (missing.length > 0) {
      console.warn(
        `[UMKM] Baris "${cleanCell(row.nama_umkm) || "(tanpa nama)"}" (Status=Tampil) dilewati — kolom wajib kosong: ${missing.join(", ")}`
      );
      return false;
    }
    return true;
  }

  function createPlaceholder() {
    const placeholder = document.createElement("div");
    placeholder.className = "media-placeholder";
    const iconWrap = document.createElement("span");
    iconWrap.innerHTML = ICONS.image;
    const text = document.createElement("span");
    text.textContent = t("noPhotoText");
    placeholder.append(iconWrap, text);
    return placeholder;
  }

  function createMediaElement(url, altText, lazy = true) {
    const thumbUrl = toDriveThumbnail(url);
    if (!thumbUrl) return createPlaceholder();

    const img = document.createElement("img");
    img.src = thumbUrl;
    img.alt = altText;
    if (lazy) img.loading = "lazy";
    img.addEventListener("error", () => img.replaceWith(createPlaceholder()));
    return img;
  }

  function renderSkeletons(container, count = 3) {
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const card = document.createElement("div");
      card.className = "skeleton-card";
      card.setAttribute("aria-hidden", "true");
      card.innerHTML =
        `<div class="skeleton-media skeleton-shimmer"></div>` +
        `<div class="skeleton-body">` +
        `<div class="skeleton-line w-70 skeleton-shimmer"></div>` +
        `<div class="skeleton-line w-95 skeleton-shimmer"></div>` +
        `<div class="skeleton-line w-50 skeleton-shimmer"></div>` +
        `</div>`;
      container.appendChild(card);
    }
  }

  function renderStatusBox(container, message, isError = false, resetAction = null) {
    container.innerHTML = "";
    const box = document.createElement("div");
    box.className = isError ? "status-box is-error" : "status-box";
    const p = document.createElement("span");
    p.textContent = message;
    box.appendChild(p);

    if (resetAction) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-outline";
      btn.textContent = t("resetFilterBtn");
      btn.addEventListener("click", resetAction);
      box.appendChild(btn);
    }

    container.appendChild(box);
  }

  function updateCountPill(pillEl, status, count) {
    if (status !== "ready") {
      pillEl.hidden = true;
      return;
    }
    pillEl.hidden = false;
    pillEl.textContent = t("countLabel").replace("{n}", String(count));
  }

  function getCategoryKey(item) {
    return (item.kategori || "").trim().toLowerCase();
  }

  function renderUmkmCategories() {
    if (state.umkmStatus !== "ready") {
      els.umkmCategories.hidden = true;
      return;
    }

    const categoryMap = new Map();
    state.umkm.forEach((item) => {
      const key = getCategoryKey(item);
      if (!key) return;
      if (!categoryMap.has(key)) {
        categoryMap.set(key, localizedField(item, "kategori", "kategori_en") || item.kategori);
      }
    });

    if (categoryMap.size === 0) {
      els.umkmCategories.hidden = true;
      state.umkmCategory = "__all__";
      return;
    }

    if (state.umkmCategory !== "__all__" && !categoryMap.has(state.umkmCategory)) {
      state.umkmCategory = "__all__";
    }

    els.umkmCategories.hidden = false;
    els.umkmCategories.innerHTML = "";

    const createChip = (key, label) => {
      const btn = document.createElement("button");
      const active = state.umkmCategory === key;
      btn.type = "button";
      btn.className = active ? "filter-chip is-active" : "filter-chip";
      btn.textContent = label;
      btn.setAttribute("aria-pressed", String(active));
      btn.addEventListener("click", () => {
        state.umkmCategory = key;
        renderUmkmCategories();
        renderUmkm();
      });
      return btn;
    };

    els.umkmCategories.appendChild(createChip("__all__", t("filterAll")));
    categoryMap.forEach((label, key) => {
      els.umkmCategories.appendChild(createChip(key, label));
    });
  }

  function renderPotensi() {
    const container = els.potensiContainer;
    if (state.potensiStatus === "loading") {
      updateCountPill(els.potensiCount, "loading", 0);
      return renderSkeletons(container);
    }
    if (state.potensiStatus === "error-config") {
      updateCountPill(els.potensiCount, "error", 0);
      return renderStatusBox(container, t("errorConfig"), true);
    }
    if (state.potensiStatus === "error-fetch") {
      updateCountPill(els.potensiCount, "error", 0);
      return renderStatusBox(container, t("errorFetch"), true);
    }
    if (state.potensi.length === 0) {
      updateCountPill(els.potensiCount, "ready", 0);
      return renderStatusBox(container, t("emptyPotensi"));
    }

    const q = state.potensiQuery.trim().toLowerCase();
    const filtered = q
      ? state.potensi.filter((item) =>
          [
            item.nama_potensi,
            item.nama_potensi_en,
            item.deskripsi_singkat,
            item.deskripsi_singkat_en,
            item.deskripsi_lengkap,
            item.deskripsi_lengkap_en,
          ].some((val) => (val || "").toLowerCase().includes(q))
        )
      : state.potensi;

    updateCountPill(els.potensiCount, "ready", filtered.length);

    if (filtered.length === 0) {
      return renderStatusBox(
        container,
        t("emptySearchPotensi").replace("{q}", state.potensiQuery.trim()),
        false,
        () => {
          state.potensiQuery = "";
          els.potensiSearch.value = "";
          els.potensiSearchClear.hidden = true;
          renderPotensi();
          els.potensiSearch.focus();
        }
      );
    }

    container.innerHTML = "";
    filtered.forEach((item) => {
      const nama = localizedField(item, "nama_potensi", "nama_potensi_en");
      const singkat = localizedField(item, "deskripsi_singkat", "deskripsi_singkat_en");

      const card = document.createElement("button");
      card.type = "button";
      card.className = "item-card";

      const media = document.createElement("div");
      media.className = "card-media";
      media.appendChild(createMediaElement(item.link_foto_drive, nama));

      const body = document.createElement("div");
      body.className = "card-body";

      const title = document.createElement("span");
      title.className = "card-title";
      title.textContent = nama || "-";

      const desc = document.createElement("span");
      desc.className = "card-text";
      desc.textContent = singkat;

      const cta = document.createElement("span");
      cta.className = "card-cta";
      const ctaText = document.createElement("span");
      ctaText.textContent = t("btnDetail");
      const arrowWrap = document.createElement("span");
      arrowWrap.innerHTML = ICONS.arrow;
      cta.append(ctaText, arrowWrap);

      body.append(title, desc, cta);
      card.append(media, body);
      card.addEventListener("click", () => openModal("potensi", item, card));
      container.appendChild(card);
    });
  }

  function renderUmkm() {
    const container = els.umkmContainer;
    if (state.umkmStatus === "loading") {
      updateCountPill(els.umkmCount, "loading", 0);
      return renderSkeletons(container);
    }
    if (state.umkmStatus === "error-config") {
      updateCountPill(els.umkmCount, "error", 0);
      return renderStatusBox(container, t("errorConfig"), true);
    }
    if (state.umkmStatus === "error-fetch") {
      updateCountPill(els.umkmCount, "error", 0);
      return renderStatusBox(container, t("errorFetch"), true);
    }
    if (state.umkm.length === 0) {
      updateCountPill(els.umkmCount, "ready", 0);
      return renderStatusBox(container, t("emptyUmkm"));
    }

    const q = state.umkmQuery.trim().toLowerCase();
    const filtered = state.umkm.filter((item) => {
      const catMatch =
        state.umkmCategory === "__all__" || getCategoryKey(item) === state.umkmCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return [
        item.nama_umkm,
        item.dusun_alamat,
        item.kategori,
        item.kategori_en,
        item.deskripsi_produk,
        item.deskripsi_produk_en,
      ].some((val) => (val || "").toLowerCase().includes(q));
    });

    updateCountPill(els.umkmCount, "ready", filtered.length);

    if (filtered.length === 0) {
      return renderStatusBox(container, t("emptySearchUmkm"), false, () => {
        state.umkmQuery = "";
        state.umkmCategory = "__all__";
        els.umkmSearch.value = "";
        els.umkmSearchClear.hidden = true;
        renderUmkmCategories();
        renderUmkm();
      });
    }

    container.innerHTML = "";
    filtered.forEach((item) => {
      const nama = (item.nama_umkm || "").trim();
      const dusun = (item.dusun_alamat || "").trim();
      const kategori = localizedField(item, "kategori", "kategori_en");
      const deskripsi = localizedField(item, "deskripsi_produk", "deskripsi_produk_en");

      const card = document.createElement("button");
      card.type = "button";
      card.className = "item-card";

      const media = document.createElement("div");
      media.className = "card-media";
      media.appendChild(createMediaElement(item.link_foto_drive, nama));

      const body = document.createElement("div");
      body.className = "card-body";

      if (kategori) {
        const badge = document.createElement("span");
        badge.className = "card-badge";
        badge.textContent = kategori;
        body.appendChild(badge);
      }

      const title = document.createElement("span");
      title.className = "card-title";
      title.textContent = nama || "-";
      body.appendChild(title);

      if (dusun) {
        const meta = document.createElement("span");
        meta.className = "card-meta";
        const pinWrap = document.createElement("span");
        pinWrap.innerHTML = ICONS.pin;
        const metaText = document.createElement("span");
        metaText.textContent = dusun;
        meta.append(pinWrap, metaText);
        body.appendChild(meta);
      }

      const desc = document.createElement("span");
      desc.className = "card-text";
      desc.textContent = deskripsi;

      const cta = document.createElement("span");
      cta.className = "card-cta";
      const ctaText = document.createElement("span");
      ctaText.textContent = t("btnDetail");
      const arrowWrap = document.createElement("span");
      arrowWrap.innerHTML = ICONS.arrow;
      cta.append(ctaText, arrowWrap);

      body.append(desc, cta);
      card.append(media, body);
      card.addEventListener("click", () => openModal("umkm", item, card));
      container.appendChild(card);
    });
  }

  function populateModal(type, item) {
    els.modalMedia.innerHTML = "";
    els.modalBadge.hidden = true;
    els.modalMeta.hidden = true;
    els.modalActions.hidden = true;
    els.modalWaBtn.hidden = true;
    els.modalMapsBtn.hidden = true;

    if (type === "potensi") {
      const nama = localizedField(item, "nama_potensi", "nama_potensi_en");
      const lengkap =
        localizedField(item, "deskripsi_lengkap", "deskripsi_lengkap_en") ||
        localizedField(item, "deskripsi_singkat", "deskripsi_singkat_en");

      els.modalMedia.appendChild(createMediaElement(item.link_foto_drive, nama, false));
      els.modalTitle.textContent = nama || "-";
      els.modalDescription.textContent = lengkap;
      return;
    }

    const nama = (item.nama_umkm || "").trim();
    const dusun = (item.dusun_alamat || "").trim();
    const kategori = localizedField(item, "kategori", "kategori_en");
    const deskripsi = localizedField(item, "deskripsi_produk", "deskripsi_produk_en");
    const waNumber = formatWaNumber(item.nomor_wa);
    const mapsUrl = (item.link_maps || "").trim();

    els.modalMedia.appendChild(createMediaElement(item.link_foto_drive, nama, false));
    els.modalTitle.textContent = nama || "-";
    els.modalDescription.textContent = deskripsi;

    if (kategori) {
      els.modalBadge.textContent = kategori;
      els.modalBadge.hidden = false;
    }

    if (dusun) {
      els.modalMeta.innerHTML = "";
      const pinWrap = document.createElement("span");
      pinWrap.innerHTML = ICONS.pin;
      const textWrap = document.createElement("span");
      textWrap.textContent = dusun;
      els.modalMeta.append(pinWrap, textWrap);
      els.modalMeta.hidden = false;
    }

    let hasAction = false;

    if (waNumber) {
      const template = t("waMessage") || "Halo, saya tertarik dengan produk dari {nama}.";
      const message = template.replaceAll("{nama}", nama || "UMKM Desa Kertosari");
      els.modalWaBtn.href = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
      els.modalWaBtn.innerHTML = "";
      const iconWrap = document.createElement("span");
      iconWrap.innerHTML = ICONS.whatsapp;
      const label = document.createElement("span");
      label.textContent = t("btnWhatsapp");
      els.modalWaBtn.append(iconWrap, label);
      els.modalWaBtn.hidden = false;
      hasAction = true;
    }

    if (isValidHttpUrl(mapsUrl)) {
      els.modalMapsBtn.href = mapsUrl;
      els.modalMapsBtn.innerHTML = "";
      const label = document.createElement("span");
      label.textContent = t("btnMaps");
      const iconWrap = document.createElement("span");
      iconWrap.innerHTML = ICONS.external;
      els.modalMapsBtn.append(label, iconWrap);
      els.modalMapsBtn.hidden = false;
      hasAction = true;
    }

    els.modalActions.hidden = !hasAction;
  }

  function openModal(type, item, triggerEl) {
    clearTimeout(state.modalCloseTimer);
    state.activeModal = { type, item };
    state.lastTrigger = triggerEl || null;
    populateModal(type, item);
    els.modal.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => {
      els.modal.classList.add("is-open");
      els.modalClose.focus();
    });
  }

  function closeModal() {
    if (els.modal.hidden) return;
    els.modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    state.activeModal = null;
    state.modalCloseTimer = setTimeout(() => {
      els.modal.hidden = true;
      if (state.lastTrigger) {
        state.lastTrigger.focus();
        state.lastTrigger = null;
      }
    }, 220);
  }

  async function fetchSheetRows(csvUrl, validator, label) {
    const res = await fetch(csvUrl, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const rows = parseCsv(text);
    if (rows.length > 0 && !Object.prototype.hasOwnProperty.call(rows[0], "status")) {
      console.warn(
        `[${label}] Kolom header "Status" tidak ditemukan. Header yang terbaca:`,
        Object.keys(rows[0])
      );
    }
    return validator ? rows.filter(validator) : rows.filter(isTampil);
  }

  async function loadProfilTab(csvUrl) {
    if (!isValidHttpUrl(csvUrl)) return;
    try {
      const res = await fetch(csvUrl, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const rows = parseCsv(text);
      if (rows.length === 0) {
        console.warn("[Profil] Baris data (baris 2) pada tab Profil masih kosong.");
        return;
      }
      applyProfilRow(rows[0]);
    } catch (err) {
      console.warn(
        "[Profil] Gagal memuat tab Profil, memakai data awal:",
        err.message
      );
    }
  }

  async function loadAllData() {
    renderPotensi();
    renderUmkm();

    let config;
    try {
      const res = await fetch("/api/config", { cache: "no-store" });
      if (!res.ok) throw new Error("Config unavailable");
      config = await res.json();
    } catch {
      state.potensiStatus = "error-config";
      state.umkmStatus = "error-config";
      renderPotensi();
      renderUmkm();
      return;
    }

    state.enableEnglish = Boolean(config.enableEnglish);
    els.langSwitch.hidden = !state.enableEnglish;

    const urlLang = new URLSearchParams(window.location.search).get("lang");
    let savedLang = "";
    try {
      savedLang = localStorage.getItem(STORAGE_LANG) || "";
    } catch {}

    const preferredLang = urlLang === "en" || urlLang === "id" ? urlLang : savedLang;
    if (state.enableEnglish && preferredLang === "en") {
      setLanguage("en", false);
    } else {
      setLanguage("id", false);
    }

    const loadTab = async (url, key, statusKey, validator, label, onDone) => {
      if (!isValidHttpUrl(url)) {
        state[statusKey] = "error-config";
        onDone();
        return;
      }
      try {
        state[key] = await fetchSheetRows(url, validator, label);
        state[statusKey] = "ready";
      } catch {
        state[key] = [];
        state[statusKey] = "error-fetch";
      }
      onDone();
    };

    await Promise.all([
      loadProfilTab(config.profilCsvUrl),
      loadTab(
        config.potensiCsvUrl,
        "potensi",
        "potensiStatus",
        isValidPotensiRow,
        "Potensi",
        renderPotensi
      ),
      loadTab(
        config.umkmCsvUrl,
        "umkm",
        "umkmStatus",
        isValidUmkmRow,
        "UMKM",
        () => {
          renderUmkmCategories();
          renderUmkm();
        }
      ),
    ]);
  }

  function setupObservers() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      animateStatsCountUp();
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    if (els.statsGrid) {
      const statsObserver = new IntersectionObserver(
        (entries, observer) => {
          if (entries.some((e) => e.isIntersecting)) {
            animateStatsCountUp();
            observer.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      statsObserver.observe(els.statsGrid);
    }

    const sections = ["profil", "potensi", "umkm"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          els.navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.dataset.section === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  function handleScroll() {
    const scrollY = window.scrollY;
    els.header.classList.toggle("is-scrolled", scrollY > 12);
    els.backToTop.classList.toggle("is-visible", scrollY > 360);

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min((scrollY / maxScroll) * 100, 100) : 0;
    els.scrollProgress.style.width = `${pct}%`;
  }

  function bindEvents() {
    if (els.footerYear) {
      els.footerYear.textContent = String(new Date().getFullYear());
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    els.themeToggle.addEventListener("click", () => {
      setTheme(state.theme === "dark" ? "light" : "dark");
    });

    els.backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    els.menuToggle.addEventListener("click", () => {
      const isOpen = els.nav.classList.toggle("is-open");
      els.menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    els.nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        els.nav.classList.remove("is-open");
        els.menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    els.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.enableEnglish) setLanguage(btn.dataset.lang, true);
      });
    });

    els.potensiSearch.addEventListener("input", (event) => {
      state.potensiQuery = event.target.value;
      els.potensiSearchClear.hidden = !state.potensiQuery;
      renderPotensi();
    });

    els.potensiSearchClear.addEventListener("click", () => {
      state.potensiQuery = "";
      els.potensiSearch.value = "";
      els.potensiSearchClear.hidden = true;
      renderPotensi();
      els.potensiSearch.focus();
    });

    els.umkmSearch.addEventListener("input", (event) => {
      state.umkmQuery = event.target.value;
      els.umkmSearchClear.hidden = !state.umkmQuery;
      renderUmkm();
    });

    els.umkmSearchClear.addEventListener("click", () => {
      state.umkmQuery = "";
      els.umkmSearch.value = "";
      els.umkmSearchClear.hidden = true;
      renderUmkm();
      els.umkmSearch.focus();
    });

    document.querySelectorAll("[data-copy-address]").forEach((btn) => {
      btn.addEventListener("click", copyAddress);
    });

    els.modalClose.addEventListener("click", closeModal);
    els.modal.addEventListener("click", (event) => {
      if (event.target === els.modal) closeModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeModal();
    });
  }

  bindEvents();
  applyStaticTranslations();
  setupObservers();
  loadAllData();
})();