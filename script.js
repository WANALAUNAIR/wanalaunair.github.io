/* =========================================================
   PENGATURAN UTAMA — Ubah link, Maps & kontak di sini saja
   ========================================================= */
const CONFIG = {
  // Kosongkan ("") selama uji coba lokal di laptop.
  // Nanti diisi URL Web App dari Google Apps Script agar online.
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbxXStBEMa6ZtJCAlltlxIBkPh3NxI2xLnsY3GPa5otF5p6G9XIXk0wZ58iwtzWzwQ/exec",

  // Kode tes SEMENTARA khusus mode lokal (bukan nomor anggota asli!).
  demoMemberCode: "WNL-TEST",

  // Link Google Maps lokasi organisasi (bisa diganti link Share titik sekretariat nanti)
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=WANALA+Universitas+Airlangga+Surabaya",

  // Kontak WhatsApp CP (format internasional tanpa + atau spasi)
  whatsappNumber: "6281237693562",
  whatsappText: "Halo CP WANALA UNAIR, saya ingin bertanya informasi terkait organisasi.",

  // Tautan resmi (ganti sesuai URL aktif WANALA)
  links: [
    {
      label: "Apa Sih UKM Wanala ?",
      sub: "Podcast & pengenalan organisasi",
      url: "https://www.youtube.com/live/ZUl43XW3Ajw?si=auXu5I2dUQ34Lsdj",
      type: "podcast",
      accent: true
    },
    {
      label: "Instagram",
      sub: "@wanalaunair",
      url: "https://www.instagram.com/wanalaunair?utm_source=ig_web_button_share_sheet&dmpr=ZDNlZDc0MzIxNw==",
      type: "instagram",
      accent: false
    },
    {
      label: "TikTok",
      sub: "Video singkat & keseruan kegiatan",
      url: "https://www.tiktok.com/@wanala.unair?_r=1&_t=ZS-9CPdGaA0EoJ",
      type: "tiktok",
      accent: false
    },
    {
      label: "YouTube",
      sub: "Dokumentasi ekspedisi & diklat",
      url: "https://youtube.com/@wanalaunair?si=eDzkOpjjACsknvEp",
      type: "youtube",
      accent: true
    }
  ]
};

const STORAGE_KEY = "wanala_demo_news_v1";

const SAMPLE_NEWS = [
  {
    id: "sample-1",
    title: "Contoh: Arsip Publikasi Kegiatan & Prestasi WANALA UNAIR",
    url: "https://news.unair.ac.id/",
    date: "2026-12-21",
    isSample: true
  },
  {
    id: "sample-2",
    title: "Contoh: Liputan Media Ekspedisi & Konservasi Alam Bebas",
    url: "https://www.unair.ac.id/",
    date: "2026-12-20",
    isSample: true
  }
];

/* =========================================================
   UTILITAS
   ========================================================= */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function normalizeUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname.includes(".")) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return "tautan luar";
  }
}

function formatDateId(dateStr) {
   return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function getIconSvg(type) {
  const icons = {
    podcast: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1"></circle></svg>`,
    tiktok: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"></rect><polygon points="10 9 16 12 10 15 10 9"></polygon></svg>`
  };
  return icons[type] || icons.podcast;
}

let toastTimer;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

/* =========================================================
   GAMBAR CADANGAN (ANTI ICON PECAH)
   ========================================================= */
function setupFallbackMedia() {
  const logoImg = document.getElementById("logoImg");
  const logoFallback = document.getElementById("logoFallback");

  const showLogoFallback = () => {
    logoImg.style.display = "none";
    logoFallback.classList.add("is-visible");
  };

  logoImg.addEventListener("error", showLogoFallback);
  if (logoImg.complete && logoImg.naturalWidth === 0) showLogoFallback();

  const heroPhoto = document.getElementById("heroPhoto");
  const hideBrokenHero = () => heroPhoto.classList.add("is-missing");
  heroPhoto.addEventListener("error", hideBrokenHero);
  if (heroPhoto.complete && heroPhoto.naturalWidth === 0) hideBrokenHero();
}

/* =========================================================
   RENDER TAUTAN, GOOGLE MAPS & WHATSAPP
   ========================================================= */
function renderLinks() {
  const waBtn = document.getElementById("btnWaCp");
  waBtn.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(CONFIG.whatsappText)}`;

  const ticketMaps = document.getElementById("ticketMapsLink");
  const linksMaps = document.getElementById("linksMapsIcon");
  if (ticketMaps) ticketMaps.href = CONFIG.mapsUrl;
  if (linksMaps) linksMaps.href = CONFIG.mapsUrl;

  const list = document.getElementById("socialLinksList");
  list.innerHTML = CONFIG.links
    .map(
      (item) => `
      <a class="social-item ${item.accent ? "is-orange" : ""}" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
        <span class="social-icon" aria-hidden="true">${getIconSvg(item.type)}</span>
        <span class="social-meta">
          <strong>${escapeHtml(item.label)}</strong>
          <small>${escapeHtml(item.sub)}</small>
        </span>
        <span class="social-arrow" aria-hidden="true">↗</span>
      </a>`
    )
    .join("");
}

/* =========================================================
   DATA BERITA (MODE LOKAL / SIAP GOOGLE SHEETS)
   ========================================================= */
let allNews = [];

function loadLocalNews() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch {
    // Abaikan error penyimpanan browser
  }
  return [...SAMPLE_NEWS];
}

function saveLocalNews(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Abaikan error kuota
  }
}

async function fetchNews() {
  const banner = document.getElementById("demoBanner");

  if (!CONFIG.appsScriptUrl) {
    banner.hidden = false;
    allNews = loadLocalNews();
    renderNews();
    return;
  }

  banner.hidden = true;
  try {
    const res = await fetch(CONFIG.appsScriptUrl);
    const data = await res.json();
    if (Array.isArray(data.items)) {
      allNews = data.items;
    }
  } catch {
    showToast("Gagal memuat berita terbaru.");
    allNews = [];
  }
  renderNews();
}

function renderNews() {
  const query = document.getElementById("newsSearch").value.trim().toLowerCase();
  const filtered = allNews.filter((item) => {
    const domain = getDomain(item.url).toLowerCase();
    return (
      item.title.toLowerCase().includes(query) ||
      domain.includes(query)
    );
  });

  document.getElementById("newsCountBadge").textContent = String(allNews.length);

  const list = document.getElementById("newsList");
  const empty = document.getElementById("newsEmpty");

  if (filtered.length === 0) {
    list.innerHTML = "";
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  list.innerHTML = filtered
    .map((item) => {
      const domain = getDomain(item.url);
      const initial = (domain[0] || "B").toUpperCase();
      return `
        <a class="news-item" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
          <div class="news-thumb" aria-hidden="true">${escapeHtml(initial)}</div>
          <div class="news-body">
            <div class="news-title">${escapeHtml(item.title)}</div>
            <div class="news-meta">
              <span class="source-tag">${escapeHtml(domain)}</span>
              <span>${escapeHtml(formatDateId(item.date))}</span>
              ${item.isSample ? `<span class="sample-tag">Contoh</span>` : ""}
            </div>
          </div>
          <span class="news-ext" aria-hidden="true">↗</span>
        </a>`;
    })
    .join("");
}

/* =========================================================
   MODAL KIRIM BERITA
   ========================================================= */
function openModal() {
  const modal = document.getElementById("newsModal");
  modal.hidden = false;
  document.getElementById("formMessage").hidden = true;
  document.getElementById("memberId").focus();
}

function closeModal() {
  document.getElementById("newsModal").hidden = true;
}

function setFormMessage(text, isError) {
  const el = document.getElementById("formMessage");
  el.textContent = text;
  el.className = `form-message ${isError ? "is-error" : "is-success"}`;
  el.hidden = false;
}

async function handleSubmitNews(event) {
  event.preventDefault();

  const memberId = document.getElementById("memberId").value.trim();
  const title = document.getElementById("newsTitle").value.trim();
  const rawUrl = document.getElementById("newsUrl").value.trim();
  const normalizedUrl = normalizeUrl(rawUrl);

  if (!memberId || !title || !normalizedUrl) {
    setFormMessage("Pastikan Nomor Anggota, Judul Berita, dan Link yang valid sudah diisi.", true);
    return;
  }

  const submitBtn = document.getElementById("submitNewsBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Mengirim...";

  try {
    if (!CONFIG.appsScriptUrl) {
      if (memberId.toUpperCase() !== CONFIG.demoMemberCode) {
        setFormMessage(
          `Nomor anggota tidak cocok. Di mode uji coba ini gunakan: ${CONFIG.demoMemberCode}`,
          true
        );
        return;
      }

      const newItem = {
        id: `local-${Date.now()}`,
        title,
        url: normalizedUrl,
        date: new Date().toISOString().slice(0, 10),
        isSample: false
      };

      allNews.unshift(newItem);
      saveLocalNews(allNews);
      renderNews();
      event.target.reset();
      setFormMessage("Berita berhasil ditambahkan (mode uji coba lokal)!", false);
      showToast("Berita baru tayang di daftar!");
      setTimeout(closeModal, 900);
      return;
    }

    const res = await fetch(CONFIG.appsScriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ memberId, title, url: normalizedUrl })
    });
    const result = await res.json();

    if (!result.ok) {
      setFormMessage(result.message || "Nomor anggota tidak terdaftar.", true);
      return;
    }

    event.target.reset();
    showToast("Berita berhasil dipublikasikan!");
    await fetchNews();
    setTimeout(closeModal, 800);
  } catch {
    setFormMessage("Terjadi kendala koneksi saat mengirim berita. Coba lagi ya.", true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Publikasikan Berita";
  }
}

/* =========================================================
   NAVIGASI, TAB PROFIL & SALIN LINK
   ========================================================= */
function activateTab(tabName) {
  const buttons = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");

  buttons.forEach((b) => {
    const active = b.dataset.tab === tabName;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-selected", String(active));
  });

  panels.forEach((p) => {
    p.classList.toggle("is-active", p.dataset.panel === tabName);
  });
}

function setupNavigation() {
  const navButtons = document.querySelectorAll("[data-target]");
  const jumpButtons = document.querySelectorAll("[data-jump]");

  const goTo = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    navButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.target === id);
    });
  };

  navButtons.forEach((btn) => btn.addEventListener("click", () => goTo(btn.dataset.target)));
  jumpButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.openTab) activateTab(btn.dataset.openTab);
      goTo(btn.dataset.jump);
    });
  });
}

function setupTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });
}

function setupCopyBio() {
  document.getElementById("btnCopyBio").addEventListener("click", async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link halaman berhasil disalin!");
    } catch {
      showToast("Salin manual link dari address bar browser.");
    }
  });
}

/* =========================================================
   JALANKAN SEMUA FITUR
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  setupFallbackMedia();
  renderLinks();
  setupNavigation();
  setupTabs();
  setupCopyBio();
  fetchNews();

  document.getElementById("newsSearch").addEventListener("input", renderNews);
  document.getElementById("newsForm").addEventListener("submit", handleSubmitNews);

  ["openModalSidebar", "openModalHero", "openModalNews", "openModalMobile"].forEach((id) => {
    document.getElementById(id).addEventListener("click", openModal);
  });

  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("newsModal").addEventListener("click", (e) => {
    if (e.target.id === "newsModal") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
});

/* =========================================================
   ANIMASI SCROLL REVEAL, PROGRES, SCROLL SPY & TIKET 3D
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Garis progres scroll di bagian atas layar
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.appendChild(progressBar);

  // 2. Scroll spy menu navigasi samping & bawah
  const sectionIds = ["beranda", "tautan", "berita", "profil"];
  const navButtons = document.querySelectorAll(".nav-btn[data-target], .bnav-btn[data-target]");
  let scrollTicking = false;

  const syncScrollUI = () => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${progress})`;

    let activeId = sectionIds[0];
    const triggerY = window.innerHeight * 0.36;

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= triggerY) {
        activeId = id;
      }
    });

    if (maxScroll > 0 && scrollY >= maxScroll - 4) {
      activeId = sectionIds[sectionIds.length - 1];
    }

    navButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.target === activeId);
    });

    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(syncScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  syncScrollUI();

  if (reducedMotion) return;

  // 3. Scroll reveal bertahap buat kartu-kartu utama
  document.documentElement.classList.add("anim-ready");

  const revealTargets = [
    { selector: ".ticket-card", delay: "0.05s" },
    { selector: ".action-card", delay: "0.14s" },
    { selector: ".hero-card", delay: "0.1s" },
    { selector: ".links-card", delay: "0.18s" },
    { selector: ".news-card", delay: "0.06s" },
    { selector: ".profile-card", delay: "0.06s" },
    { selector: ".site-footer", delay: "0.05s" }
  ];

  const elements = [];
  revealTargets.forEach(({ selector, delay }) => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.classList.add("reveal-on-scroll");
    el.style.setProperty("--reveal-delay", delay);
    elements.push(el);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -12px 0px" }
    );
    elements.forEach((el) => observer.observe(el));
  } else {
    elements.forEach((el) => el.classList.add("is-revealed"));
  }

  // 4. Efek miring 3D halus di kartu tiket (khusus kursor laptop/PC)
  const ticket = document.querySelector(".ticket-card");
  if (ticket && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let tiltRaf = null;

    ticket.addEventListener("mouseenter", () => {
      ticket.classList.remove("is-tilt-reset");
      ticket.classList.add("is-tilting");
    });

    ticket.addEventListener("mousemove", (event) => {
      const rect = ticket.getBoundingClientRect();
      const dx = (event.clientX - rect.left) / rect.width - 0.5;
      const dy = (event.clientY - rect.top) / rect.height - 0.5;

      if (tiltRaf) window.cancelAnimationFrame(tiltRaf);
      tiltRaf = window.requestAnimationFrame(() => {
        const rotateY = (dx * 7).toFixed(2);
        const rotateX = (-dy * 5).toFixed(2);
        ticket.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
      });
    });

    ticket.addEventListener("mouseleave", () => {
      if (tiltRaf) window.cancelAnimationFrame(tiltRaf);
      ticket.classList.remove("is-tilting");
      ticket.classList.add("is-tilt-reset");
      ticket.style.transform = "";
    });
  }
});

async function loadWeatherSurabaya() {
  const nowIcon = document.getElementById("wNowIcon");
  const nowTemp = document.getElementById("wNowTemp");
  const nowDesc = document.getElementById("wNowDesc");
  const hourlyBox = document.getElementById("wHourly");
  if (!nowTemp || !hourlyBox) return;

  const weatherMap = (code, isNight) => {
    if (code === 0) return { icon: isNight ? "🌙" : "☀️", text: "Cerah" };
    if (code <= 3) return { icon: isNight ? "☁️" : "⛅", text: "Berawan" };
    if (code <= 48) return { icon: "🌫️", text: "Berkabut" };
    if (code <= 67) return { icon: "🌧️", text: "Hujan" };
    if (code <= 82) return { icon: "🌦️", text: "Hujan Lokal" };
    return { icon: "⛈️", text: "Badai Petir" };
  };

  try {
    const url =
      "https://api.open-meteo.com/v1/forecast?latitude=-7.2575&longitude=112.7521&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code&timezone=Asia%2FJakarta";
    const res = await fetch(url);
    const data = await res.json();

    const cur = data.current;
    const curInfo = weatherMap(cur.weather_code, cur.is_day === 0);
    nowIcon.textContent = curInfo.icon;
    nowTemp.textContent = `${Math.round(cur.temperature_2m)}°`;
    nowDesc.textContent = `${curInfo.text} • Surabaya`;

    const currentHour = new Date().getHours();
    let startIdx = data.hourly.time.findIndex((t) => Number(t.slice(11, 13)) === currentHour);
    if (startIdx < 0) startIdx = 0;

    hourlyBox.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const idx = startIdx + i * 3; // jeda tiap 3 jam kayak di desain
      if (idx >= data.hourly.time.length) break;
      const hourNum = Number(data.hourly.time[idx].slice(11, 13));
      const label = i === 0 ? "Now" : `${String(hourNum).padStart(2, "0")}:00`;
      const temp = Math.round(data.hourly.temperature_2m[idx]);
      const isNight = hourNum >= 18 || hourNum < 6;
      const info = weatherMap(data.hourly.weather_code[idx], isNight);

      hourlyBox.innerHTML += `
        <div class="weather-slot">
          <span>${label}</span>
          <span class="weather-slot-icon">${info.icon}</span>
          <span class="weather-slot-temp">${temp}°</span>
        </div>
      `;
    }
  } catch (err) {
    nowDesc.textContent = "Cuaca gagal dimuat";
  }
}

document.addEventListener("DOMContentLoaded", loadWeatherSurabaya);
