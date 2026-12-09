
const { db } = require("../models/db");

// GET semua pesanan
exports.getPesanan = async (req, res) => {
    try {
        const { id_pelanggan, status } = req.query;

        let sql = `
            SELECT *
            FROM pesanan
            WHERE 1=1
        `;

        const params = [];

        if (id_pelanggan) {
            sql += " AND id_pelanggan = ?";
            params.push(id_pelanggan);
        }

        if (status) {
            sql += " AND status = ?";
            params.push(status);
        }

        sql += " ORDER BY id_pesanan DESC";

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

// GET detail pesanan
exports.getPesananById = async (req, res) => {
    try {
        const [pesanan] = await db.query(
            "SELECT * FROM pesanan WHERE id_pesanan = ?",
            [req.params.id]
        );

        if (pesanan.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Pesanan tidak ditemukan"
            });
        }

        const [detail] = await db.query(
            `SELECT dp.*, p.nama_produk
             FROM detail_pesanan dp
             JOIN produk p ON dp.id_produk = p.id_produk
             WHERE dp.id_pesanan = ?`,
            [req.params.id]
        );

        res.json({
            success: true,
            pesanan: pesanan[0],
            detail: detail
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// POST membuat pesanan
exports.createPesanan = async (req, res) => {
    const connection = await db.getConnection();

    try {
        const { id_pelanggan, items } = req.body;

        if (!id_pelanggan || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Pelanggan dan daftar produk wajib diisi"
            });
        }

        await connection.beginTransaction();

        let total_harga = 0;
        const detailItems = [];

        for (const item of items) {
            const jumlah = Number(item.jumlah);

            if (!item.id_produk || !Number.isInteger(jumlah) || jumlah <= 0) {
                throw new Error("ID produk atau jumlah produk tidak valid");
            }

            const [produk] = await connection.query(
                `SELECT id_produk, nama_produk, harga, stok
                 FROM produk
                 WHERE id_produk = ?
                 FOR UPDATE`,
                [item.id_produk]
            );

            if (produk.length === 0) {
                throw new Error("Produk tidak ditemukan");
            }

            if (produk[0].stok < jumlah) {
                throw new Error(
                    `Stok ${produk[0].nama_produk} tidak mencukupi`
                );
            }

            const subtotal = Number(produk[0].harga) * jumlah;

            total_harga += subtotal;

            detailItems.push({
                id_produk: produk[0].id_produk,
                jumlah,
                harga: produk[0].harga,
                subtotal
            });
        }

        const [pesanan] = await connection.query(
            `INSERT INTO pesanan
             (id_pelanggan, tanggal_pesanan, total_harga, status)
             VALUES (?, NOW(), ?, ?)`,
            [id_pelanggan, total_harga, "menunggu"]
        );

        const id_pesanan = pesanan.insertId;

        for (const item of detailItems) {
            await connection.query(
                `INSERT INTO detail_pesanan
                 (id_pesanan, id_produk, jumlah, harga, subtotal)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    id_pesanan,
                    item.id_produk,
                    item.jumlah,
                    item.harga,
                    item.subtotal
                ]
            );

            await connection.query(
                `UPDATE produk
                 SET stok = stok - ?
                 WHERE id_produk = ?`,
                [item.jumlah, item.id_produk]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Pesanan berhasil dibuat",
            id_pesanan,
            total_harga
        });

    } catch (error) {
        await connection.rollback();

        res.status(500).json({
            success: false,
            message: error.message
        });

    } finally {
        connection.release();
    }
};

// PATCH mengubah status pesanan
exports.updateStatusPesanan = async (req, res) => {
    try {
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                message: "Status pesanan wajib diisi"
            });
        }

        const [result] = await db.query(
            "UPDATE pesanan SET status = ? WHERE id_pesanan = ?",
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Pesanan tidak ditemukan"
            });
        }

        res.json({
            success: true,
            message: "Status pesanan berhasil diperbarui"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }

    module.exports = {
    getPesanan,
    getPesananById,
    createPesanan,
    updateStatusPesanan
};
};
