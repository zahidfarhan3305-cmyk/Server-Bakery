
const { db } = require("../models/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// LOGIN
exports.login = async (req, res) => {
    try {
        const { username, no_hp, password } = req.body;
        const identity = username || no_hp;

        if (!identity || !password) {
            return res.status(400).json({
                success: false,
                message: "Username/nomor HP dan password wajib diisi"
            });
        }

        // Cari akun pada tabel pengguna
        const [users] = await db.query(
            "SELECT * FROM pengguna WHERE username = ? OR no_hp = ? LIMIT 1",
            [identity, identity]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Akun tidak ditemukan"
            });
        }

        const user = users[0];

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: "Password salah"
            });
        }

        const token = jwt.sign(
            {
                id_pengguna: user.id_pengguna,
                username: user.username,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        res.json({
            success: true,
            message: "Login berhasil",
            access_token: token,
            profile: {
                id_pengguna: user.id_pengguna,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// LOGOUT
exports.logout = async (req, res) => {
    res.json({
        success: true,
        message: "Logout berhasil. Hapus token dari browser atau aplikasi."
    });
};
