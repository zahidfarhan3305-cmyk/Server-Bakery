
const express = require("express");
const router = express.Router();

const {
    getProduk,
    getProdukById,
    createProduk,
    updateProduk,
    updateStok,
    deleteProduk
} = require("../controllers/produkController");

router.get("/", getProduk);
router.get("/:id", getProdukById);
router.post("/", createProduk);
router.put("/:id", updateProduk);
router.patch("/:id/stok", updateStok);
router.delete("/:id", deleteProduk);

module.exports = router;

