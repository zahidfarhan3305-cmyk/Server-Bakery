
const express = require("express");
const router = express.Router();

const {
    getPelanggan,
    registerPelanggan
} = require("../controllers/pelangganController");

router.get("/", getPelanggan);
router.post("/register", registerPelanggan);

module.exports = router;
