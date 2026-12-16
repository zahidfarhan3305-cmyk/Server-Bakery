

const { db } = require("../models/db");

// ==========================================
// VALIDASI DATA
// ==========================================

function validasiProduk(data) {
    const { id_kategori, nama_produk, harga, stok, deskripsi } = data;

    if (!Number.isInteger(Number(id_kategori)) || Number(id_kategori) <= 0) {
        return "ID kategori harus berupa angka positif.";
    }

    if (!nama_produk || typeof nama_produk !== "string" || !nama_produk.trim()) {
        return "Nama produk wajib diisi.";
    }

    if (nama_produk.trim().length > 150) {
        return "Nama produk maksimal 150 karakter.";
    }

    if (harga === undefined || harga === "" || !Number.isFinite(Number(harga)) || Number(harga) < 0) {
        return "Harga harus berupa angka dan tidak boleh negatif.";
    }

    if (stok === undefined || !Number.isInteger(Number(stok)) || Number(stok) < 0) {
        return "Stok harus berupa bilangan bulat dan tidak boleh negatif.";
    }

    return null;
}

// ==========================================
// GET: MENAMPILKAN SEMUA PRODUK
// GET /produk
// ==========================================

async function getAllProduk(req, res) {
    try {
        const { id_kategori, search } = req.query;

        let sql = `
            SELECT
                p.id_produk,
                p.id_kategori,
                p.nama_produk,
                p.harga,
                p.stok,
                p.deskripsi,
                k.nama_kategori AS kategori
            FROM produk p
            LEFT JOIN kategori k
                ON p.id_kategori = k.id_kategori
            WHERE 1 = 1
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

        sql += " ORDER BY p.id_produk DESC";

        const [produk] = await db.query(sql, params);

        return res.status(200).json({
            success: true,
            message: "Data produk berhasil ditampilkan.",
            total: produk.length,
            data: produk
        });

    } catch (error) {
        console.error("Get produk:", error.message);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil data produk."
        });
    }
}

// ==========================================
// GET: MENAMPILKAN PRODUK BERDASARKAN ID
// GET /produk/:id_produk
// ==========================================

async function getProdukById(req, res) {
    try {
        const id_produk = Number(req.params.id_produk);

        if (!Number.isInteger(id_produk) || id_produk <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid."
            });
        }

        const [produk] = await db.query(
            `SELECT
                p.id_produk,
                p.id_kategori,
                p.nama_produk,
                p.harga,
                p.stok,
                p.deskripsi,
                k.nama_kategori AS kategori
             FROM produk p
             LEFT JOIN kategori k
                ON p.id_kategori = k.id_kategori
             WHERE p.id_produk = ?`,
            [id_produk]
        );

        if (produk.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Detail produk berhasil ditampilkan.",
            data: produk[0]
        });

    } catch (error) {
        console.error("Get produk by ID:", error.message);

        return res.status(500).json({
            success: false,
            message: "Gagal mengambil detail produk."
        });
    }
}

// ==========================================
// POST: MENAMBAHKAN PRODUK
// POST /produk
// ==========================================

async function createProduk(req, res) {
    try {
        const errorValidasi = validasiProduk(req.body);

        if (errorValidasi) {
            return res.status(400).json({
                success: false,
                message: errorValidasi
            });
        }

        const {
            id_kategori,
            nama_produk,
            harga,
            stok,
            deskripsi
        } = req.body;

        const [kategori] = await db.query(
            "SELECT id_kategori FROM kategori WHERE id_kategori = ?",
            [id_kategori]
        );

        if (kategori.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Kategori tidak ditemukan."
            });
        }

        const [result] = await db.query(
            `INSERT INTO produk
                (id_kategori, nama_produk, harga, stok, deskripsi)
             VALUES (?, ?, ?, ?, ?)`,
            [
                Number(id_kategori),
                nama_produk.trim(),
                Number(harga),
                Number(stok),
                deskripsi || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Produk berhasil ditambahkan.",
            data: {
                id_produk: result.insertId,
                id_kategori: Number(id_kategori),
                nama_produk: nama_produk.trim(),
                harga: Number(harga),
                stok: Number(stok),
                deskripsi: deskripsi || null
            }
        });

    } catch (error) {
        console.error("Create produk:", error.message);

        return res.status(500).json({
            success: false,
            message: "Gagal menambahkan produk."
        });
    }
}

// ==========================================
// PUT: MEMPERBARUI PRODUK
// PUT /produk/:id_produk
// ==========================================

async function updateProduk(req, res) {
    try {
        const id_produk = Number(req.params.id_produk);

        if (!Number.isInteger(id_produk) || id_produk <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid."
            });
        }

        const errorValidasi = validasiProduk(req.body);

        if (errorValidasi) {
            return res.status(400).json({
                success: false,
                message: errorValidasi
            });
        }

        const {
            id_kategori,
            nama_produk,
            harga,
            stok,
            deskripsi
        } = req.body;

        const [produk] = await db.query(
            "SELECT id_produk FROM produk WHERE id_produk = ?",
            [id_produk]
        );

        if (produk.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan."
            });
        }

        const [kategori] = await db.query(
            "SELECT id_kategori FROM kategori WHERE id_kategori = ?",
            [id_kategori]
        );

        if (kategori.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Kategori tidak ditemukan."
            });
        }

        await db.query(
            `UPDATE produk
             SET id_kategori = ?,
                 nama_produk = ?,
                 harga = ?,
                 stok = ?,
                 deskripsi = ?
             WHERE id_produk = ?`,
            [
                Number(id_kategori),
                nama_produk.trim(),
                Number(harga),
                Number(stok),
                deskripsi || null,
                id_produk
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Produk berhasil diperbarui."
        });

    } catch (error) {
        console.error("Update produk:", error.message);

        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui produk."
        });
    }
}

// ==========================================
// PATCH: MEMPERBARUI STOK PRODUK
// PATCH /produk/:id_produk/stok
// ==========================================

async function updateStok(req, res) {
    try {
        const id_produk = Number(req.params.id_produk);
        const { stok, perubahan_stok } = req.body;

        if (!Number.isInteger(id_produk) || id_produk <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid."
            });
        }

        if (stok === undefined && perubahan_stok === undefined) {
            return res.status(400).json({
                success: false,
                message: "Isi stok atau perubahan_stok."
            });
        }

        if (stok !== undefined) {
            if (!Number.isInteger(Number(stok)) || Number(stok) < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Stok harus berupa bilangan bulat dan tidak negatif."
                });
            }
        }

        if (perubahan_stok !== undefined) {
            if (!Number.isInteger(Number(perubahan_stok))) {
                return res.status(400).json({
                    success: false,
                    message: "Perubahan stok harus berupa bilangan bulat."
                });
            }
        }

        const [produk] = await db.query(
            "SELECT stok FROM produk WHERE id_produk = ?",
            [id_produk]
        );

        if (produk.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan."
            });
        }

        if (stok !== undefined) {
            await db.query(
                "UPDATE produk SET stok = ? WHERE id_produk = ?",
                [Number(stok), id_produk]
            );
        } else {
            const stokBaru = Number(produk[0].stok) + Number(perubahan_stok);

            if (stokBaru < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Stok tidak boleh menjadi negatif."
                });
            }

            await db.query(
                "UPDATE produk SET stok = stok + ? WHERE id_produk = ?",
                [Number(perubahan_stok), id_produk]
            );
        }

        return res.status(200).json({
            success: true,
            message: "Stok produk berhasil diperbarui."
        });

    } catch (error) {
        console.error("Update stok:", error.message);

        return res.status(500).json({
            success: false,
            message: "Gagal memperbarui stok produk."
        });
    }
}

// ==========================================
// DELETE: MENGHAPUS PRODUK
// DELETE /produk/:id_produk
// ==========================================

async function deleteProduk(req, res) {
    try {
        const id_produk = Number(req.params.id_produk);

        if (!Number.isInteger(id_produk) || id_produk <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID produk tidak valid."
            });
        }

        const [produk] = await db.query(
            "SELECT id_produk FROM produk WHERE id_produk = ?",
            [id_produk]
        );

        if (produk.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Produk tidak ditemukan."
            });
        }

        await db.query(
            "DELETE FROM produk WHERE id_produk = ?",
            [id_produk]
        );

        return res.status(200).json({
            success: true,
            message: "Produk berhasil dihapus."
        });

    } catch (error) {
        console.error("Delete produk:", error.message);

        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                success: false,
                message: "Produk tidak dapat dihapus karena sudah digunakan dalam transaksi."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Gagal menghapus produk."
        });
    }
}

// ==========================================
// EXPORT CONTROLLER
// ==========================================

module.exports = {
    getAllProduk,
    getProdukById,
    createProduk,
    updateProduk,
    updateStok,
    deleteProduk
};
