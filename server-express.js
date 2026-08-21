const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware untuk membaca data dari form dan JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Agar server bisa membaca folder 'public' untuk file HTML
app.use(express.static(path.join(__dirname, 'public')));

// 1. Koneksi ke Database SQLite
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) console.error('Gagal koneksi database:', err.message);
    else console.log('Terhubung ke database SQLite!');
});

// Buat tabel jika belum ada
db.run(`CREATE TABLE IF NOT EXISTS pesan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    isi TEXT
)`);

// 2. Endpoint API untuk mengambil semua data (Format JSON)
app.get('/api/pesan', (req, res) => {
    db.all("SELECT * FROM pesan", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Gagal membaca database' });
        }
        res.json(rows);
    });
});

// 3. Endpoint untuk Menerima Data dari Form (Metode POST)
app.post('/tambah', (req, res) => {
    const pesanBaru = req.body.pesan;

    if (!pesanBaru) {
        return res.status(400).send('Pesan tidak boleh kosong!');
    }

    db.run(`INSERT INTO pesan (isi) VALUES (?)`, [pesanBaru], function(err) {
        if (err) {
            return res.status(500).send('Gagal menyimpan data');
        }
        // Setelah berhasil disimpan, arahkan kembali ke halaman utama
        res.redirect('/');
    });
});

// Jalankan Server
// Endpoint untuk Mengedit Data
app.post('/edit/:id', (req, res) => {
    const id = req.params.id;
    const pesanBaru = req.body.pesan;

    if (!pesanBaru) {
        return res.status(400).send('Pesan tidak boleh kosong!');
    }

    db.run(`UPDATE pesan SET isi = ? WHERE id = ?`, [pesanBaru, id], function(err) {
        if (err) {
            return res.status(500).send('Gagal mengedit data');
        }
        res.sendStatus(200);
    });
});
// Endpoint untuk Menghapus Data
app.post('/hapus/:id', (req, res) => {
    const id = req.params.id;
    
    db.run(`DELETE FROM pesan WHERE id = ?`, [id], function(err) {
        if (err) {
            return res.status(500).send('Gagal menghapus data');
        }
        res.sendStatus(200); // Kirim status sukses
    });
}); app.listen(PORT, () => {
    console.log(`Server lengkap berjalan di http://localhost:${PORT}`);
});