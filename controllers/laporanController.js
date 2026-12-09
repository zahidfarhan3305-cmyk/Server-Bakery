
const { db } = require("../models/db");

exports.getLaporanPenjualan = async (req, res) => {
    try {
        const { tanggal_mulai, tanggal_akhir } = req.query;

        let sql = `
            SELECT
                DATE(tanggal_pesanan) AS tanggal,
                COUNT(id_pesanan) AS jumlah_transaksi,
                SUM(total_harga) AS total_penjualan
            FROM pesanan
            WHERE status = 'dibayar'
        `;

        const params = [];

        if (tanggal_mulai) {
            sql += " AND DATE(tanggal_pesanan) >= ?";
            params.push(tanggal_mulai);
        }

        if (tanggal_akhir) {
            sql += " AND DATE(tanggal_pesanan) <= ?";
            params.push(tanggal_akhir);
        }

        sql += " GROUP BY DATE(tanggal_pesanan) ORDER BY tanggal DESC";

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
