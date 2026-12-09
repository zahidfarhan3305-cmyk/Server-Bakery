
const { db } = require("../models/db");

// GET semua kategori
exports.getKategori = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM kategori ORDER BY id_kategori DESC"
        );

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST tambah kategori
exports.createKategori = async (req, res) => {
    try {
        const { nama_kategori } = req.body;

        if (!nama_kategori) {
            return res.status(400).json({
                success: false,
                message: "Nama kategori wajib diisi"
            });
        }

        const [result] = await db.query(
            "INSERT INTO kategori (nama_kategori) VALUES (?)",
            [nama_kategori]
        );

        res.status(201).json({
            success: true,
            message: "Kategori berhasil ditambahkan",
            id_kategori: result.insertId
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
