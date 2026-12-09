
const API = "/api";

let produkData = [];
let kategoriData = [];

// FORMAT RUPIAH
function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(value || 0);
}

// NOTIFIKASI
function notify(message) {
    const notification = document.getElementById("notification");

    notification.textContent = message;
    notification.classList.add("show");

    setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}

// REQUEST API
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
        throw new Error(result.message || "Terjadi kesalahan");
    }

    return result;
}

// NAVIGASI
function showPage(page) {
    document.querySelectorAll(".page").forEach(element => {
        element.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    const titles = {
        dashboard: "Dashboard",
        produk: "Manajemen Produk",
        kategori: "Manajemen Kategori",
        pelanggan: "Data Pelanggan",
        pesanan: "Data Pesanan",
        pembayaran: "Pembayaran",
        laporan: "Laporan Penjualan"
    };

    document.getElementById("page-title").textContent =
        titles[page] || page;

    if (page === "dashboard") loadDashboard();
    if (page === "produk") loadProduk();
    if (page === "kategori") loadKategori();
    if (page === "pelanggan") loadPelanggan();
    if (page === "pesanan") loadPesanan();
}

document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

// DASHBOARD
async function loadDashboard() {
    try {
        const [produk, kategori, pelanggan] = await Promise.all([
            apiRequest(`${API}/produk`),
            apiRequest(`${API}/kategori`),
            apiRequest(`${API}/pelanggan`)
        ]);

        const products = produk.data || [];
        const categories = kategori.data || [];
        const customers = pelanggan.data || [];

        document.getElementById("total-produk").textContent =
            products.length;

        document.getElementById("total-kategori").textContent =
            categories.length;

        document.getElementById("total-pelanggan").textContent =
            customers.length;

        document.getElementById("total-stok").textContent =
            products.reduce((total, item) => total + Number(item.stok || 0), 0);

        const tbody = document.getElementById("dashboard-produk");

        tbody.innerHTML = products.slice(0, 5).map(item => `
            <tr>
                <td>${item.id_produk}</td>
                <td>${escapeHTML(item.nama_produk)}</td>
                <td>${escapeHTML(item.nama_kategori || "-")}</td>
                <td>${formatRupiah(item.harga)}</td>
                <td>${item.stok}</td>
            </tr>
        `).join("") || `
            <tr><td colspan="5">Belum ada produk.</td></tr>
        `;

    } catch (error) {
        notify(error.message);
    }
}

// MENCEGAH HTML DARI DATA DATABASE DIEKSEKUSI
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// PRODUK
async function loadProduk() {
    try {
        const result = await apiRequest(`${API}/produk`);

        produkData = result.data || [];

        renderProduk(produkData);
        await loadKategoriOptions();

    } catch (error) {
        notify(error.message);
    }
}

function renderProduk(data) {
    const tbody = document.getElementById("produk-table");

    tbody.innerHTML = data.map(item => `
        <tr>
            <td>${item.id_produk}</td>
            <td>${escapeHTML(item.nama_produk)}</td>
            <td>${escapeHTML(item.nama_kategori || "-")}</td>
            <td>${formatRupiah(item.harga)}</td>
            <td>${item.stok}</td>
            <td>
                <button
                    class="action-btn edit-btn"
                    onclick="editProduk(${item.id_produk})">
                    Edit
                </button>

                <button
                    class="action-btn delete-btn"
                    onclick="hapusProduk(${item.id_produk})">
                    Hapus
                </button>
            </td>
        </tr>
    `).join("") || `
        <tr><td colspan="6">Belum ada produk.</td></tr>
    `;
}

// PENCARIAN PRODUK
document.getElementById("search-produk").addEventListener("input", event => {
    const keyword = event.target.value.toLowerCase();

    const filtered = produkData.filter(item =>
        String(item.nama_produk).toLowerCase().includes(keyword)
    );

    renderProduk(filtered);
});

// MODAL PRODUK
function openProductModal() {
    document.getElementById("produk-form").reset();
    document.getElementById("id-produk").value = "";

    document.getElementById("modal-title").textContent = "Tambah Produk";

    document.getElementById("product-modal").classList.add("show");
}

function closeProductModal() {
    document.getElementById("product-modal").classList.remove("show");
}

// DROPDOWN KATEGORI
async function loadKategoriOptions() {
    try {
        const result = await apiRequest(`${API}/kategori`);

        kategoriData = result.data || [];

        const select = document.getElementById("id-kategori");

        select.innerHTML = `
            <option value="">Pilih kategori</option>
        `;

        kategoriData.forEach(item => {
            select.innerHTML += `
                <option value="${item.id_kategori}">
                    ${escapeHTML(item.nama_kategori)}
                </option>
            `;
        });

    } catch (error) {
        notify(error.message);
    }
}

// TAMBAH / EDIT PRODUK
document.getElementById("produk-form").addEventListener("submit", async event => {
    event.preventDefault();

    const id = document.getElementById("id-produk").value;

    const data = {
        id_kategori: document.getElementById("id-kategori").value || null,
        nama_produk: document.getElementById("nama-produk").value,
        harga: Number(document.getElementById("harga-produk").value),
        stok: Number(document.getElementById("stok-produk").value),
        deskripsi: document.getElementById("deskripsi-produk").value
    };

    try {
        await apiRequest(
            id ? `${API}/produk/${id}` : `${API}/produk`,
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(data)
            }
        );

        notify(id ? "Produk berhasil diperbarui" : "Produk berhasil ditambahkan");

        closeProductModal();

        await loadProduk();
        await loadDashboard();

    } catch (error) {
        notify(error.message);
    }
});

// EDIT PRODUK
async function editProduk(id) {
    try {
        const result = await apiRequest(`${API}/produk/${id}`);
        const item = result.data;

        await loadKategoriOptions();

        document.getElementById("id-produk").value = item.id_produk;
        document.getElementById("nama-produk").value = item.nama_produk;
        document.getElementById("id-kategori").value = item.id_kategori || "";
        document.getElementById("harga-produk").value = item.harga;
        document.getElementById("stok-produk").value = item.stok;
        document.getElementById("deskripsi-produk").value = item.deskripsi || "";

        document.getElementById("modal-title").textContent = "Edit Produk";

        document.getElementById("product-modal").classList.add("show");

    } catch (error) {
        notify(error.message);
    }
}

// HAPUS PRODUK
async function hapusProduk(id) {
    if (!confirm("Apakah kamu yakin ingin menghapus produk ini?")) return;

    try {
        await apiRequest(`${API}/produk/${id}`, {
            method: "DELETE"
        });

        notify("Produk berhasil dihapus");

        await loadProduk();
        await loadDashboard();

    } catch (error) {
        notify(error.message);
    }
}

// KATEGORI
async function loadKategori() {
    try {
        const result = await apiRequest(`${API}/kategori`);
        kategoriData = result.data || [];

        document.getElementById("kategori-table").innerHTML =
            kategoriData.map(item => `
                <tr>
                    <td>${item.id_kategori}</td>
                    <td>${escapeHTML(item.nama_kategori)}</td>
                </tr>
            `).join("") || `
                <tr><td colspan="2">Belum ada kategori.</td></tr>
            `;

    } catch (error) {
        notify(error.message);
    }
}

// TAMBAH KATEGORI
document.getElementById("kategori-form").addEventListener("submit", async event => {
    event.preventDefault();

    const nama_kategori = document.getElementById("nama-kategori").value;

    try {
        await apiRequest(`${API}/kategori`, {
            method: "POST",
            body: JSON.stringify({ nama_kategori })
        });

        document.getElementById("kategori-form").reset();

        notify("Kategori berhasil ditambahkan");

        await loadKategori();
        await loadDashboard();

    } catch (error) {
        notify(error.message);
    }
});

// PELANGGAN
async function loadPelanggan() {
    try {
        const result = await apiRequest(`${API}/pelanggan`);

        document.getElementById("pelanggan-table").innerHTML =
            (result.data || []).map(item => `
                <tr>
                    <td>${item.id_pelanggan}</td>
                    <td>${escapeHTML(item.nama)}</td>
                    <td>${escapeHTML(item.no_hp)}</td>
                    <td>${escapeHTML(item.alamat || "-")}</td>
                </tr>
            `).join("") || `
                <tr><td colspan="4">Belum ada pelanggan.</td></tr>
            `;

    } catch (error) {
        notify(error.message);
    }
}

// PESANAN
async function loadPesanan() {
    try {
        const result = await apiRequest(`${API}/pesanan`);

        document.getElementById("pesanan-table").innerHTML =
            (result.data || []).map(item => `
                <tr>
                    <td>${item.id_pesanan}</td>
                    <td>${item.id_pelanggan}</td>
                    <td>${escapeHTML(item.tanggal_pesanan || "-")}</td>
                    <td>${formatRupiah(item.total_harga)}</td>
                    <td>${escapeHTML(item.status)}</td>
                </tr>
            `).join("") || `
                <tr><td colspan="5">Belum ada pesanan.</td></tr>
            `;

    } catch (error) {
        notify(error.message);
    }
}

// PEMBAYARAN
document.getElementById("pembayaran-form").addEventListener("submit", async event => {
    event.preventDefault();

    const data = {
        id_pesanan: Number(document.getElementById("bayar-id-pesanan").value),
        metode: document.getElementById("metode-pembayaran").value,
        jumlah_bayar: Number(document.getElementById("jumlah-bayar").value)
    };

    try {
        await apiRequest(`${API}/pembayaran`, {
            method: "POST",
            body: JSON.stringify(data)
        });

        notify("Pembayaran berhasil disimpan");

        document.getElementById("pembayaran-form").reset();

        await loadPesanan();

    } catch (error) {
        notify(error.message);
    }
});

// LAPORAN
async function loadLaporan() {
    const mulai = document.getElementById("tanggal-mulai").value;
    const akhir = document.getElementById("tanggal-akhir").value;

    const params = new URLSearchParams();

    if (mulai) params.set("tanggal_mulai", mulai);
    if (akhir) params.set("tanggal_akhir", akhir);

    try {
        const result = await apiRequest(
            `${API}/laporan/penjualan?${params.toString()}`
        );

        document.getElementById("laporan-table").innerHTML =
            (result.data || []).map(item => `
                <tr>
                    <td>${escapeHTML(item.tanggal)}</td>
                    <td>${item.jumlah_transaksi}</td>
                    <td>${formatRupiah(item.total_penjualan)}</td>
                </tr>
            `).join("") || `
                <tr><td colspan="3">Tidak ada data penjualan.</td></tr>
            `;

    } catch (error) {
        notify(error.message);
    }
}

// MULAI APLIKASI
document.addEventListener("DOMContentLoaded", () => {
    loadDashboard();
});
