// =========================
// Smooth scroll
// =========================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    document
      .querySelector(this.getAttribute('href'))
      .scrollIntoView({ behavior: 'smooth' });
  });
});

// =========================
// Konfigurasi penyimpanan
// =========================

const STORAGE_KEYS = {
  ORDERS: "buildmate_orders",
  TUKANG: "buildmate_tukang"
};

function loadData(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Gagal parse data dari localStorage:", e);
    return [];
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// =========================
// FORM PERMINTAAN PELANGGAN
// =========================

// Form cepat di bagian hero (opsional)
const quickForm = document.getElementById("quick-request-form");

if (quickForm) {
  quickForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(quickForm);
    const order = {
      id: Date.now(),
      nama: "Pengguna (quick)",
      wa: formData.get("wa"),
      alamat: formData.get("lokasi"),
      jenis: formData.get("jenis"),
      budget: null,
      deskripsi: "Permintaan singkat dari form cepat.",
      createdAt: new Date().toISOString()
    };

    const orders = loadData(STORAGE_KEYS.ORDERS);
    orders.unshift(order);
    saveData(STORAGE_KEYS.ORDERS, orders);

    renderOrders();
    quickForm.reset();
    alert("Permintaan tersimpan di browser (demo).");
  });
}

// Form lengkap pelanggan
const orderForm = document.getElementById("order-form-full");

if (orderForm) {
  orderForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(orderForm);
    const order = {
      id: Date.now(),
      nama: formData.get("nama"),
      wa: formData.get("wa"),
      alamat: formData.get("alamat"),
      jenis: formData.get("jenis"),
      budget: formData.get("budget") || null,
      deskripsi: formData.get("deskripsi"),
      createdAt: new Date().toISOString()
    };

    const orders = loadData(STORAGE_KEYS.ORDERS);
    orders.unshift(order);
    saveData(STORAGE_KEYS.ORDERS, orders);

    renderOrders();
    orderForm.reset();
    alert("Permintaan tukang tersimpan di browser (demo).");
  });
}

function renderOrders() {
  const listEl = document.getElementById("orders-list");
  const container = document.getElementById("orders-container");
  if (!listEl || !container) return;

  const orders = loadData(STORAGE_KEYS.ORDERS);

  if (!orders.length) {
    listEl.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  listEl.classList.remove("hidden");
  container.innerHTML = "";

  orders.forEach((o) => {
    const div = document.createElement("div");
    div.className = "card-item";
    div.innerHTML = `
      <div class="card-item-header">
        <span class="card-item-title">${escapeHtml(o.nama)} – ${escapeHtml(o.alamat)}</span>
        <span class="card-item-tag">${escapeHtml(o.jenis)}</span>
      </div>
      <div class="card-item-body">
        <div>WA: ${escapeHtml(o.wa)}</div>
        ${o.budget ? `<div>Perkiraan anggaran: Rp ${Number(o.budget).toLocaleString("id-ID")}</div>` : ""}
        <div>${escapeHtml(o.deskripsi)}</div>
      </div>
    `;
    container.appendChild(div);
  });
}

// =========================
// FORM PENDAFTARAN TUKANG
// =========================

const tukangForm = document.getElementById("tukang-form");

if (tukangForm) {
  tukangForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(tukangForm);
    const tukang = {
      id: Date.now(),
      nama: formData.get("nama"),
      wa: formData.get("wa"),
      domisili: formData.get("domisili"),
      spesialisasi: formData.get("spesialisasi"),
      pengalaman: formData.get("pengalaman"),
      deskripsi: formData.get("deskripsi")
    };

    const list = loadData(STORAGE_KEYS.TUKANG);
    list.unshift(tukang);
    saveData(STORAGE_KEYS.TUKANG, list);

    renderTukang();
    tukangForm.reset();
    alert("Profil tukang tersimpan di browser (demo).");
  });
}

function renderTukang() {
  // SESUAIKAN DENGAN HTML: di HTML kamu punya <div class="row" id="tukang-list">
  const container = document.getElementById("tukang-list");
  if (!container) return;

  const tukangList = loadData(STORAGE_KEYS.TUKANG);

  container.innerHTML = "";

  if (!tukangList.length) {
    container.innerHTML = "<p class='text-muted'>Belum ada tukang terdaftar.</p>";
    return;
  }

  tukangList.forEach((t) => {
    const col = document.createElement("div");
    col.className = "col-md-4 mb-3";

    col.innerHTML = `
      <div class="card h-100">
        <div class="card-body">
          <h5 class="card-title">${escapeHtml(t.nama)}</h5>
          <h6 class="card-subtitle mb-2 text-muted">
            ${escapeHtml(t.spesialisasi)} · ${escapeHtml(t.domisili)}
          </h6>
          <p class="card-text">
            Pengalaman: ${escapeHtml(t.pengalaman)} tahun<br>
            WA: ${escapeHtml(t.wa)}
          </p>
          <p class="card-text">${escapeHtml(t.deskripsi)}</p>
        </div>
      </div>
    `;

    container.appendChild(col);
  });
}

// =========================
// Helper kecil untuk keamanan
// =========================

function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// =========================
// Seed data tukang awal (contoh Magelang)
// =========================

(function seedInitialTukang() {
  const existing = loadData(STORAGE_KEYS.TUKANG);
  if (existing && existing.length > 0) return;

  const initialTukang = [
    {
      id: Date.now() - 3,
      nama: "Pak Slamet",
      wa: "0812-0000-0001",
      domisili: "Kramat Selatan, Magelang",
      spesialisasi: "Tukang bangunan umum",
      pengalaman: "10",
      deskripsi: "Pengalaman bangun dan renovasi rumah sederhana."
    },
    {
      id: Date.now() - 2,
      nama: "Mas Joko",
      wa: "0812-0000-0002",
      domisili: "Jurangombo, Magelang",
      spesialisasi: "Cat",
      pengalaman: "5",
      deskripsi: "Spesialis cat interior dan eksterior, rapi dan bersih."
    },
    {
      id: Date.now() - 1,
      nama: "Pak Rahmat",
      wa: "0812-0000-0003",
      domisili: "Tidar, Magelang",
      spesialisasi: "Kamar mandi",
      pengalaman: "8",
      deskripsi: "Ahli perbaikan kamar mandi dan keramik."
    }
  ];

  saveData(STORAGE_KEYS.TUKANG, initialTukang);
})();

// =========================
// Render awal saat halaman dibuka
// =========================

renderOrders();
renderTukang();