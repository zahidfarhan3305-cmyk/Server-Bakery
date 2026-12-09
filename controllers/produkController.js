
const { db } = require("../models/db");

// GET semua produk
exports.getProduk = async (req, res) => {
    try {
        const { id_kategori, search } = req.query;

        let sql = `
            SELECT p.*, k.nama_kategori
            FROM produk p
            LEFT JOIN kategori k
            ON p.id_kategori = k.id_kategori
            WHERE 1=1
        `;

        const params = [];

        if (id_kategori) {
            sql += " AND p.id_kategori = ?";
            params.push(id_kategori);
        }

        if (search) {
            sql += " AND p.nama_produk LIKE ?";
            params.push(`%${search}%`);
        }

        const [rows] = await db.query(sql, params);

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

// GET produk berdasarkan ID
exports.getProdukById = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT * FROM produk WHERE id_produk = ?`,
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan"
            });
        }

        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST tambah produk
exports.createProduk = async (req, res) => {
    try {
        const {
            id_kategori,
            nama_produk,
            harga,
            stok,
            deskripsi
        } = req.body;

        if (!nama_produk || harga === undefined || stok === undefined) {
            return res.status(400).json({
                success: false,
                message: "Nama produk, harga, dan stok wajib diisi"
            });
        }

        const [result] = await db.query(
            `INSERT INTO produk
            (id_kategori, nama_produk, harga, stok, deskripsi)
            VALUES (?, ?, ?, ?, ?)`,
            [
                id_kategori || null,
                nama_produk,
                harga,
                stok,
                deskripsi || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Produk berhasil ditambahkan",
            id_produk: result.insertId
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// PUT ubah produk
exports.updateProduk = async (req, res) => {
    try {
        const {
            id_kategori,
            nama_produk,
            harga,
            stok,
            deskripsi
        } = req.body;

        const [result] = await db.query(
            `UPDATE produk
            SET id_kategori = ?,
                nama_produk = ?,
                harga = ?,
                stok = ?,
                deskripsi = ?
            WHERE id_produk = ?`,
            [
                id_kategori || null,
                nama_produk,
                harga,
                stok,
                deskripsi || null,
                req.params.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan"
            });
        }

        res.json({
            success: true,
            message: "Produk berhasil diperbarui"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// PATCH ubah stok
exports.updateStok = async (req, res) => {
    try {
        const { stok, perubahan_stok } = req.body;

        if (stok === undefined && perubahan_stok === undefined) {
            return res.status(400).json({
                success: false,
                message: "Masukkan stok atau perubahan_stok"
            });
        }

        let sql;
        let params;

        if (stok !== undefined) {
            sql = "UPDATE produk SET stok = ? WHERE id_produk = ?";
            params = [stok, req.params.id];
        } else {
            sql = `
                UPDATE produk
                SET stok = stok + ?
                WHERE id_produk = ?
                AND stok + ? >= 0
            `;
            params = [
                perubahan_stok,
                req.params.id,
                perubahan_stok
            ];
        }

        const [result] = await db.query(sql, params);

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Produk tidak ditemukan atau stok tidak mencukupi"
            });
        }

        res.json({
            success: true,
            message: "Stok berhasil diperbarui"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE produk
exports.deleteProduk = async (req, res) => {
    try {
        const [result] = await db.query(
            "DELETE FROM produk WHERE id_produk = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan"
            });
        }

        res.json({
            success: true,
            message: "Produk berhasil dihapus"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
