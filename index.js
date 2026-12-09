// File pengujian endpoint PUT produk.
// Jalankan server terlebih dahulu dengan: npm start
const API_URL = 'http://localhost:3000';
const id_produk = 1; // Ganti dengan ID produk yang benar-benar ada di database.

const dataProduk = {
  id_kategori: 1,
  nama_produk: 'Roti Cokelat Premium',
  harga: 15000,
  stok: 50,
  deskripsi: 'Roti cokelat premium dengan isian cokelat'
};

async function testPUT() {
  try {
    const response = await fetch(`${API_URL}/produk/${id_produk}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dataProduk)
    });

    const result = await response.json();
    console.log('HTTP Status:', response.status);
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('Gagal menghubungi API:', err.message);
  }
}

testPUT();