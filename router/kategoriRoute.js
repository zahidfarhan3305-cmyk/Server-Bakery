
const express = require("express");
const router = express.Router();

const {
    getKategori,
    createKategori
} = require("../controllers/kategoriController");

router.get("/", getKategori);
router.post("/", createKategori);

module.exports = router;

