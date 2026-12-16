
const express = require("express");
const router = express.Router();

const validasiProduk = require("../middleware/validasiProduk");
const { verifyToken } = require("../middleware/authMiddleware");

const {
    getAllProduk,
    getProdukById,
    createProduk,
    updateProduk,
    updateStok,
    deleteProduk
} = require("../controllers/produkController");

// ==========================================
// GET: MENAMPILKAN SEMUA PRODUK
// GET /produk
// ==========================================

router.get("/", getAllProduk);

// ==========================================
// POST: MENAMBAHKAN PRODUK
// POST /produk
// ==========================================

router.post("/", validasiProduk, createProduk);

// ==========================================
// PATCH: MEMPERBARUI STOK PRODUK
// PATCH /produk/:id_produk/stok
// ==========================================

router.patch("/:id_produk/stok", updateStok);

// ==========================================
// GET: MENAMPILKAN DETAIL PRODUK
// GET /produk/:id_produk
// ==========================================

router.get("/:id_produk", getProdukById);

// ==========================================
// PUT: MEMPERBARUI PRODUK
// PUT /produk/:id_produk
// ==========================================

router.put("/:id_produk", updateProduk);

// ==========================================
// DELETE: MENGHAPUS PRODUK
// DELETE /produk/:id_produk
// ==========================================

router.delete("/:id_produk", verifyToken, deleteProduk);

module.exports = router;
