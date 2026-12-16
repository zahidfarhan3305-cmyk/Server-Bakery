
const mysql = require("mysql2/promise");
require("dotenv").config();

// Konfigurasi koneksi database
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,

    // Mengembalikan hasil query dalam bentuk objek
    decimalNumbers: true
});

// Fungsi menguji koneksi database
async function testConnection() {
    let connection;

    try {
        connection = await db.getConnection();

        console.log("Database berhasil terhubung!");
        console.log(`Database: ${process.env.DB_NAME}`);
        console.log(`Host: ${process.env.DB_HOST}`);
        console.log(`Port: ${process.env.DB_PORT}`);

        return true;

    } catch (error) {
        console.error("Koneksi database gagal!");
        console.error(error.message);

        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

module.exports = {
    db,
    testConnection
};
