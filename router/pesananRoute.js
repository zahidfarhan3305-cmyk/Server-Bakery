
const express = require("express");
const router = express.Router();

const {
    getPesanan,
    getPesananById,
    createPesanan,
    updateStatusPesanan
} = require("../controllers/pesananController");

router.get("/", getPesanan);
router.get("/:id", getPesananById);
router.post("/", createPesanan);
router.patch("/:id/status", updateStatusPesanan);

module.exports = router;
