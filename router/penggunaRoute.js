
const express = require("express");
const router = express.Router();

const {
    getPengguna
} = require("../controllers/penggunaController");

router.get("/", getPengguna);

module.exports = router;
