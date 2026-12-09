
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { testConnection } = require("./models/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Menampilkan halaman HTML dan aset frontend
app.use(express.static(path.join(__dirname, "public")));

// Router API
app.use("/api/auth", require("./router/authRoute"));
app.use("/api/produk", require("./router/produkRoute"));
app.use("/api/kategori", require("./router/kategoriRoute"));
app.use("/api/pelanggan", require("./router/pelangganRoute"));
app.use("/api/pesanan", require("./router/pesananRoute"));
app.use("/api/pembayaran", require("./router/pembayaranRoute"));
app.use("/api/laporan", require("./router/laporanRoute"));
app.use("/api/pengguna", require("./router/penggunaRoute"));

// Halaman utama
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Endpoint pemeriksaan API
app.get("/api", (req, res) => {
    res.json({
        success: true,
        message: "API Sistem Penjualan Bakery berjalan"
    });
});

// Penanganan endpoint yang tidak ditemukan
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Endpoint tidak ditemukan"
    });
});

// Jalankan server
const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
    await testConnection();
});
