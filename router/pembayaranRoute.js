
const express = require("express");
const router = express.Router();

const {
    createPembayaran,
    getStruk
} = require("../controllers/pembayaranController");

router.post("/", createPembayaran);
router.get("/:id/struk", getStruk);

module.exports = router;
