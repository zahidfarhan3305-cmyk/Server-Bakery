
"use strict";

// =====================================================
// 1. KONFIGURASI API
// =====================================================

const API = {
    produk: "/produk",
    kategori: "/kategori",
    pelanggan: "/pelanggan",
    pesanan: "/pesanan",
    pembayaran: "/pembayaran",
    laporan: "/laporan/penjualan",
    auth: "/auth"
};


// =====================================================
// 2. STATE APLIKASI
// =====================================================

let accessToken = localStorage.getItem("access_token");

let currentUser = null;

try {
    currentUser = JSON.parse(
        localStorage.getItem("user_profile") || "null"
    );
} catch {
    currentUser = null;
}

let produkData = [];
let kategoriData = [];

let currentPage = "dashboard";


// =====================================================
// 3. HELPER
// =====================================================

const $ = (id) => document.getElementById(id);

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}

function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);
}

function showToast(message) {
    const toast = $("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function extractArray(result) {
    if (Array.isArray(result)) return result;

    if (Array.isArray(result.data)) return result.data;
    if (Array.isArray(result.produk)) return result.produk;
    if (Array.isArray(result.kategori)) return result.kategori;
    if (Array.isArray(result.rows)) return result.rows;

    if (result.data && Array.isArray(result.data.rows)) {
        return result.data.rows;
    }

    return [];
}


// =====================================================
// 4. REQUEST API
// =====================================================

async function requestAPI(url, options = {}) {
    const headers = {
        Accept: "application/json",
        ...(options.body
            ? { "Content-Type": "application/json" }
            : {}),
        ...(accessToken
            ? { Authorization: `Bearer ${accessToken}` }
            : {}),
        ...options.headers
    };

    let response;

    try {
        response = await fetch(url, {
            ...options,
            headers
        });
    } catch (error) {
        throw new Error(
            "Tidak dapat terhubung ke server. Periksa koneksi dan server."
        );
    }

    const result = await response.json().catch(() => ({}));

    if (response.status === 401) {
        showLogin();

        throw new Error(
            "Sesi login berakhir atau token tidak valid. Silakan login kembali."
        );
    }

    if (response.status === 403) {
        throw new Error("Anda tidak memiliki izin untuk melakukan tindakan ini.");
    }

    if (!response.ok || result.success === false || result.status === "error") {
        throw new Error(
            result.message || `Terjadi kesalahan HTTP ${response.status}`
        );
    }

    return result;
}


// =====================================================
// 5. LOGIN DAN LOGOUT
// =====================================================

function showLogin() {
    accessToken = null;
    currentUser = null;

    localStorage.removeItem("access_token");
    localStorage.removeItem("user_profile");

    $("appShell").hidden = true;
    $("loginScreen").hidden = false;

    $("loginPassword").value = "";
    $("loginError").textContent = "";
}

function showApp() {
    $("loginScreen").hidden = true;
    $("appShell").hidden = false;

    if (currentUser) {
        const name = currentUser.nama || currentUser.username || "Pengguna";

        $("userName").textContent = name;
        $("userRole").textContent = currentUser.role || "Pengguna";
        $("userAvatar").textContent = name.charAt(0).toUpperCase();
    }
}

async function login(username, password) {
    const response = await fetch(`${API.auth}/login`, {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username,
            password
        })
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.access_token) {
        throw new Error(
            result.message || "Username atau password salah."
        );
    }

    accessToken = result.access_token;
    currentUser = result.profile || null;

    localStorage.setItem("access_token", accessToken);
    localStorage.setItem(
        "user_profile",
        JSON.stringify(currentUser)
    );

    showApp();

    await navigate("dashboard");
}

function logout() {
    showLogin();
    showToast("Anda telah keluar dari aplikasi.");
}


// =====================================================
// 6. NAVIGASI
// =====================================================

async function navigate(page) {
    const validPages = [
        "dashboard",
        "produk",
        "kategori",
        "pelanggan",
        "pesanan",
        "pembayaran",
        "laporan"
    ];

    if (!validPages.includes(page)) {
        page = "dashboard";
    }

    currentPage = page;

    document.querySelectorAll(".page").forEach((element) => {
        element.classList.remove("active");
    });

    const targetPage = $(`page-${page}`);

    if (targetPage) {
        targetPage.classList.add("active");
    }

    document.querySelectorAll(".nav-link[data-page]").forEach((button) => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });

    const titles = {
        dashboard: "Dashboard",
        produk: "Produk",
        kategori: "Kategori",
        pelanggan: "Pelanggan",
        pesanan: "Pesanan",
        pembayaran: "Pembayaran",
        laporan: "Laporan"
    };

    $("pageTitle").textContent = titles[page];

    try {
        if (page === "dashboard") {
            await loadDashboard();
        }

        if (page === "produk") {
            await loadProduk();
            await loadKategori();
        }

        if (page === "kategori") {
            await loadKategori();
        }

    } catch (error) {
        showToast(error.message);
    }
}


// =====================================================
// 7. DATA PRODUK
// =====================================================

async function loadProduk() {
    const tbody = $("produkTable");

    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="empty-state">
                Memuat data produk...
            </td>
        </tr>
    `;

    try {
        const result = await requestAPI(API.produk);

        produkData = extractArray(result);

        renderProduk(produkData);
        updateStatistics();

        return produkData;

    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

        throw error;
    }
}


// =====================================================
// 8. TAMPILKAN PRODUK
// =====================================================

function renderProduk(data) {
    const tbody = $("produkTable");

    if (!data || data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    Belum ada data produk.
                </td>
            </tr>
        `;

        return;
    }

    tbody.innerHTML = data.map((produk) => {
        const id = produk.id_produk;
        const nama = produk.nama_produk || "-";
        const kategori = produk.nama_kategori || produk.kategori || "-";
        const harga = produk.harga || 0;
        const stok = produk.stok || 0;

        return `
            <tr>
                <td>${escapeHTML(id)}</td>

                <td>
                    <strong>${escapeHTML(nama)}</strong>
                </td>

                <td>${escapeHTML(kategori)}</td>

                <td>${formatRupiah(harga)}</td>

                <td>${escapeHTML(stok)}</td>

                <td>
                    <button
                        class="btn btn-outline"
                        data-action="edit"
                        data-id="${escapeHTML(id)}"
                        type="button"
                    >
                        Edit
                    </button>

                    <button
                        class="btn btn-outline"
                        data-action="delete"
                        data-id="${escapeHTML(id)}"
                        type="button"
                    >
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}


// =====================================================
// 9. FILTER DAN PENCARIAN PRODUK
// =====================================================

function filterProduk() {
    const keyword = $("searchProduk").value.toLowerCase().trim();
    const kategori = $("filterKategori").value;

    const filtered = produkData.filter((produk) => {
        const nama = String(produk.nama_produk || "").toLowerCase();

        const cocokNama = nama.includes(keyword);

        const cocokKategori =
            !kategori ||
            String(produk.id_kategori) === String(kategori);

        return cocokNama && cocokKategori;
    });

    renderProduk(filtered);
}


// =====================================================
// 10. DATA KATEGORI
// =====================================================

async function loadKategori() {
    const result = await requestAPI(API.kategori);

    kategoriData = extractArray(result);

    renderKategori();

    return kategoriData;
}

function renderKategori() {
    const filter = $("filterKategori");
    const select = $("id_kategori");

    const previousFilter = filter.value;
    const previousSelect = select.value;

    filter.innerHTML = `
        <option value="">Semua kategori</option>
        ${kategoriData.map((kategori) => `
            <option value="${escapeHTML(kategori.id_kategori)}">
                ${escapeHTML(kategori.nama_kategori)}
            </option>
        `).join("")}
    `;

    select.innerHTML = `
        <option value="">Pilih kategori</option>
        ${kategoriData.map((kategori) => `
            <option value="${escapeHTML(kategori.id_kategori)}">
                ${escapeHTML(kategori.nama_kategori)}
            </option>
        `).join("")}
    `;

    filter.value = previousFilter;
    select.value = previousSelect;
}


// =====================================================
// 11. STATISTIK DASHBOARD
// =====================================================

function updateStatistics() {
    const totalProduk = produkData.length;

    const totalStok = produkData.reduce((total, produk) => {
        return total + (Number(produk.stok) || 0);
    }, 0);

    const stokMenipis = produkData.filter((produk) => {
        return Number(produk.stok) <= 5;
    }).length;

    $("statProduk").textContent = totalProduk;
    $("statKategori").textContent = kategoriData.length;
    $("statStok").textContent = totalStok;
    $("statMenipis").textContent = stokMenipis;
}


// =====================================================
// 12. DASHBOARD
// =====================================================

async function loadDashboard() {
    const tbody = $("dashboardProduk");

    tbody.innerHTML = `
        <tr>
            <td colspan="4" class="empty-state">
                Memuat data...
            </td>
        </tr>
    `;

    const results = await Promise.all([
        requestAPI(API.produk),
        requestAPI(API.kategori)
    ]);

    produkData = extractArray(results[0]);
    kategoriData = extractArray(results[1]);

    updateStatistics();

    const latestProducts = produkData.slice(0, 5);

    if (latestProducts.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">
                    Belum ada produk.
                </td>
            </tr>
        `;

        return;
    }

    tbody.innerHTML = latestProducts.map((produk) => {
        return `
            <tr>
                <td>
                    <strong>
                        ${escapeHTML(produk.nama_produk || "-")}
                    </strong>
                </td>

                <td>
                    ${escapeHTML(
                        produk.nama_kategori || produk.kategori || "-"
                    )}
                </td>

                <td>${formatRupiah(produk.harga)}</td>

                <td>${escapeHTML(produk.stok || 0)}</td>
            </tr>
        `;
    }).join("");
}


// =====================================================
// 13. MODAL PRODUK
// =====================================================

function openProdukModal(produk = null) {
    $("produkForm").reset();

    $("id_produk").value = "";

    if (produk) {
        $("modalTitle").textContent = "Edit Produk";

        $("id_produk").value = produk.id_produk;
        $("nama_produk").value = produk.nama_produk || "";
        $("id_kategori").value = produk.id_kategori || "";
        $("harga").value = produk.harga || 0;
        $("stok").value = produk.stok || 0;
        $("deskripsi").value = produk.deskripsi || "";

    } else {
        $("modalTitle").textContent = "Tambah Produk";
    }

    $("produkModal").hidden = false;
}

function closeProdukModal() {
    $("produkModal").hidden = true;
    $("produkForm").reset();
}


// =====================================================
// 14. TAMBAH DAN EDIT PRODUK
// =====================================================

async function saveProduk(event) {
    event.preventDefault();

    const id = $("id_produk").value;

    const data = {
        nama_produk: $("nama_produk").value.trim(),
        harga: Number($("harga").value),
        stok: Number($("stok").value || 0),
        id_kategori: $("id_kategori").value
            ? Number($("id_kategori").value)
            : null,
        deskripsi: $("deskripsi").value.trim()
    };

    if (!data.nama_produk) {
        showToast("Nama produk wajib diisi.");
        return;
    }

    if (data.harga <= 0 || !Number.isFinite(data.harga)) {
        showToast("Harga produk harus lebih dari nol.");
        return;
    }

    const button = $("btnSimpan");

    button.disabled = true;
    button.textContent = "Menyimpan...";

    try {
        if (id) {
            await requestAPI(`${API.produk}/${id}`, {
                method: "PUT",
                body: JSON.stringify(data)
            });

            showToast("Produk berhasil diperbarui.");

        } else {
            await requestAPI(API.produk, {
                method: "POST",
                body: JSON.stringify(data)
            });

            showToast("Produk berhasil ditambahkan.");
        }

        closeProdukModal();

        await loadProduk();

        await loadKategori();

    } catch (error) {
        showToast(error.message);

    } finally {
        button.disabled = false;
        button.textContent = "Simpan Produk";
    }
}


// =====================================================
// 15. HAPUS PRODUK
// =====================================================

async function deleteProduk(id) {
    const confirmed = confirm(
        "Apakah Anda yakin ingin menghapus produk ini?"
    );

    if (!confirmed) return;

    try {
        await requestAPI(`${API.produk}/${id}`, {
            method: "DELETE"
        });

        showToast("Produk berhasil dihapus.");

        await loadProduk();

        await loadKategori();

    } catch (error) {
        showToast(error.message);
    }
}


// =====================================================
// 16. EVENT LISTENER
// =====================================================

function setupEvents() {

    // Navigasi menu
    document.querySelectorAll(".nav-link[data-page]").forEach((button) => {
        button.addEventListener("click", () => {
            navigate(button.dataset.page);
        });
    });


    // Tombol menuju produk
    document.querySelectorAll("[data-go]").forEach((button) => {
        button.addEventListener("click", () => {
            navigate(button.dataset.go);
        });
    });


    // Login
    $("loginForm").addEventListener("submit", async (event) => {
        event.preventDefault();

        const username = $("loginUsername").value.trim();
        const password = $("loginPassword").value;

        const button = $("loginButton");

        button.disabled = true;
        button.textContent = "Memeriksa...";

        $("loginError").textContent = "";

        try {
            await login(username, password);

        } catch (error) {
            $("loginError").textContent = error.message;

        } finally {
            button.disabled = false;
            button.textContent = "Masuk";
        }
    });


    // Logout
    $("logoutButton").addEventListener("click", logout);


    // Tambah produk
    $("btnTambahProduk").addEventListener("click", async () => {
        try {
            await loadKategori();
            openProdukModal();

        } catch (error) {
            showToast(error.message);
        }
    });


    // Tutup modal
    $("btnCloseModal").addEventListener("click", closeProdukModal);
    $("btnBatal").addEventListener("click", closeProdukModal);


    // Klik area luar modal
    $("produkModal").addEventListener("click", (event) => {
        if (event.target === $("produkModal")) {
            closeProdukModal();
        }
    });


    // Simpan produk
    $("produkForm").addEventListener("submit", saveProduk);


    // Pencarian
    $("searchProduk").addEventListener("input", filterProduk);


    // Filter kategori
    $("filterKategori").addEventListener("change", filterProduk);


    // Refresh produk
    $("btnRefresh").addEventListener("click", async () => {
        try {
            await loadProduk();
            await loadKategori();

            showToast("Data berhasil diperbarui.");

        } catch (error) {
            showToast(error.message);
        }
    });


    // Edit dan hapus menggunakan event delegation
    $("produkTable").addEventListener("click", async (event) => {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "edit") {
            const produk = produkData.find((item) => {
                return String(item.id_produk) === String(id);
            });

            if (!produk) {
                showToast("Data produk tidak ditemukan.");
                return;
            }

            try {
                await loadKategori();
                openProdukModal(produk);

            } catch (error) {
                showToast(error.message);
            }
        }

        if (action === "delete") {
            await deleteProduk(id);
        }
    });

}


// =====================================================
// 17. INISIALISASI APLIKASI
// =====================================================

document.addEventListener("DOMContentLoaded", async () => {

    // Menampilkan tanggal
    const todayLabel = $("todayLabel");

    if (todayLabel) {
        todayLabel.textContent = new Intl.DateTimeFormat("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(new Date());
    }

    // Memasang event listener
    setupEvents();

    // Belum login
    if (!accessToken) {
        showLogin();
        return;
    }

    // Sudah memiliki token
    showApp();

    // Validasi token sekaligus memuat data awal
    try {
        await navigate("dashboard");

    } catch (error) {
        console.error("Inisialisasi aplikasi gagal:", error);

        if (accessToken) {
            showToast(error.message);
        }
    }

});
