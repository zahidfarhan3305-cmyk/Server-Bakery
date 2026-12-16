
const { db } = require("../models/db");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

// ==========================================
// FUNGSI VERIFIKASI PASSWORD
// Mendukung bcrypt dan SHA-256
// ==========================================

async function verifyPassword(password, storedHash) {
    // Jika hash menggunakan bcrypt
    if (/^\$2[aby]\$/.test(storedHash)) {
        return await bcrypt.compare(password, storedHash);
    }

    // Jika hash menggunakan SHA-256
    if (/^[a-f0-9]{64}$/i.test(storedHash)) {
        const inputHash = crypto
            .createHash("sha256")
            .update(password)
            .digest("hex");

        const inputBuffer = Buffer.from(inputHash, "hex");
        const storedBuffer = Buffer.from(storedHash, "hex");

        return crypto.timingSafeEqual(inputBuffer, storedBuffer);
    }

    return false;
}

// ==========================================
// LOGIN
// POST /auth/login
// ==========================================

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username dan password wajib diisi"
            });
        }

        const [users] = await db.query(
            "SELECT * FROM pengguna WHERE username = ? LIMIT 1",
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Akun tidak ditemukan"
            });
        }

        const user = users[0];

        const validPassword = await verifyPassword(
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
                nama: user.nama,
                username: user.username,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login berhasil",
            access_token: token,
            profile: {
                id_pengguna: user.id_pengguna,
                nama: user.nama,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server"
        });
    }
};

// ==========================================
// LOGOUT
// ==========================================

exports.logout = async (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Logout berhasil. Hapus token dari browser atau aplikasi."
    });
};
