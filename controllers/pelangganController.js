
const { db } = require("../models/db");
const bcrypt = require("bcryptjs");

// GET semua pelanggan
exports.getPelanggan = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT id_pelanggan, nama, no_hp, alamat
             FROM pelanggan
             ORDER BY id_pelanggan DESC`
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

// POST registrasi pelanggan
exports.registerPelanggan = async (req, res) => {
    try {
        const { nama, no_hp, alamat, password } = req.body;

        if (!nama || !no_hp || !password) {
            return res.status(400).json({
                success: false,
                message: "Nama, nomor HP, dan password wajib diisi"
            });
        }

        const [existing] = await db.query(
            "SELECT id_pelanggan FROM pelanggan WHERE no_hp = ?",
            [no_hp]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Nomor HP sudah terdaftar"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            `INSERT INTO pelanggan
            (nama, no_hp, alamat, password)
            VALUES (?, ?, ?, ?)`,
            [nama, no_hp, alamat || null, hashedPassword]
        );

        res.status(201).json({
            success: true,
            message: "Pelanggan berhasil didaftarkan",
            id_pelanggan: result.insertId
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

