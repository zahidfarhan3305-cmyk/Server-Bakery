const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { testConnection } = require("./models/db");
const { verifyToken } = require("./middleware/authMiddleware");

const app = express();

// Middleware umum
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// File frontend (HTML, CSS, JS) memang dapat diakses publik.
// Data API tetap dilindungi JWT di bawah.
app.use(express.static(path.join(__dirname, "public")));

// Halaman utama
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// URL /produk dipakai juga untuk membuka halaman frontend.
// Permintaan API dari fetch/Thunder Client memakai Accept: application/json.
app.get("/produk", (req, res, next) => {
    const accept = req.get("Accept") || "";
    if (accept.includes("text/html")) {
        return res.sendFile(path.join(__dirname, "public", "index.html"));
    }
    next();
});

// Endpoint autentikasi tidak memerlukan token untuk login.
// Logout saat ini menghapus token di sisi browser; JWT tidak dicabut di server.
app.use("/auth", require("./router/authRoute"));

// Semua endpoint API bisnis dilindungi JWT.
app.use("/produk", verifyToken, require("./router/produkRoute"));
app.use("/kategori", verifyToken, require("./router/kategoriRoute"));
app.use("/pelanggan", verifyToken, require("./router/pelangganRoute"));
app.use("/pesanan", verifyToken, require("./router/pesananRoute"));
app.use("/pembayaran", verifyToken, require("./router/pembayaranRoute"));
app.use("/laporan", verifyToken, require("./router/laporanRoute"));

app.get("/api", (req, res) => {
    res.status(200).json({
        success: true,
        message: "API Sistem Penjualan Bakery berjalan",
        version: "1.0.0"
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint tidak ditemukan"
    });
});

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await testConnection();
        app.listen(PORT, () => {
            console.log("=================================");
            console.log(" SISTEM PENJUALAN BAKERY");
            console.log("=================================");
            console.log(`Server   : http://localhost:${PORT}`);
            console.log(`Dashboard: http://localhost:${PORT}/`);
            console.log(`Produk   : http://localhost:${PORT}/produk`);
            console.log(`API      : http://localhost:${PORT}/api`);
            console.log("=================================");
        });
    } catch (error) {
        console.error("Gagal menjalankan server:", error.message);
        process.exit(1);
    }
}

startServer();
