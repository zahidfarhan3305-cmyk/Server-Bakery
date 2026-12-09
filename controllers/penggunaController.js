
const { db } = require("../models/db");

// GET semua pengguna
exports.getPengguna = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT id_pengguna, username, role
             FROM pengguna
             ORDER BY id_pengguna DESC`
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
