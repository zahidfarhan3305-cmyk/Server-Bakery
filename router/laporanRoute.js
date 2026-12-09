
const express = require("express");
const router = express.Router();

const {
    getLaporanPenjualan
} = require("../controllers/laporanController");

router.get("/penjualan", getLaporanPenjualan);

module.exports = router;

