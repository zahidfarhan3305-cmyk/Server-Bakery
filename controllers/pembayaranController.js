const { db } = require('../models/db');

exports.createPembayaran = async (req, res) => {
  try {
    const { id_pesanan, metode, jumlah_bayar } = req.body;
    if (!id_pesanan || !metode || jumlah_bayar == null) {
      return res.status(400).json({ status: 'error', message: 'id_pesanan, metode, jumlah_bayar wajib diisi' });
    }
    // Asumsi kolom pembayaran: id_pesanan, metode, jumlah_bayar, status, tanggal_bayar.
    const [result] = await db.execute(
      'INSERT INTO pembayaran (id_pesanan, metode, jumlah_bayar, status, tanggal_bayar) VALUES (?, ?, ?, ?, NOW())',
      [id_pesanan, metode, jumlah_bayar, 'berhasil']
    );
    await db.execute('UPDATE pesanan SET status=? WHERE id_pesanan=?', ['dibayar', id_pesanan]);
    const [rows] = await db.execute('SELECT * FROM pembayaran WHERE id_pembayaran=?', [result.insertId]);
    res.status(201).json({ status: 'success', message: 'Pembayaran diproses', data: rows[0] });
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }); }
};

exports.getStruk = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT pb.*, ps.id_pesanan, ps.tanggal, ps.total_harga, ps.status
       FROM pembayaran pb JOIN pesanan ps ON pb.id_pesanan=ps.id_pesanan
       WHERE pb.id_pembayaran=?`, [req.params.id_pembayaran]
    );
    if (!rows.length) return res.status(404).json({ status: 'error', message: 'Pembayaran tidak ditemukan' });
    const [items] = await db.execute(
      'SELECT * FROM detail_pesanan WHERE id_pesanan=?', [rows[0].id_pesanan]
    );
    res.json({ status: 'success', data: { ...rows[0], detail_item: items } });
  } catch (err) { res.status(500).json({ status: 'error', message: err.message }); }
};
