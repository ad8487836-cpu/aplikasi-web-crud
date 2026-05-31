from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
# Mengizinkan file HTML biasa berkomunikasi dengan server Python ini
CORS(app) 

# Fungsi untuk membuat database secara otomatis saat program dijalankan
def setup_database():
    conn = sqlite3.connect('pengguna.db')
    cursor = conn.cursor()
    # Membuat tabel 'users' jika belum ada
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT
        )
    ''')
    
    # Memasukkan satu akun contoh agar bisa dites (username: admin, pass: admin123)
    cursor.execute('SELECT * FROM users WHERE username="admin"')
    if not cursor.fetchone():
        cursor.execute('INSERT INTO users (username, password) VALUES ("admin", "admin123")')
        conn.commit()
    
    conn.close()

# Rute URL yang akan dipanggil oleh JavaScript (line.js)
@app.route('/login', methods=['POST'])
def proses_login():
    # Menangkap data JSON yang dikirim dari form
    data = request.get_json()
    username_input = data.get('username')
    password_input = data.get('password')

    # Membuka database untuk mencari kecocokan
    conn = sqlite3.connect('pengguna.db')
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE username=? AND password=?', (username_input, password_input))
    user_ditemukan = cursor.fetchone()
    conn.close()

    # Memberikan jawaban kembali ke JavaScript
    if user_ditemukan:
        return jsonify({"status": "sukses", "pesan": "Berhasil login!"})
    else:
        return jsonify({"status": "gagal", "pesan": "Username atau Password salah!"})
# RUTE BARU: Untuk memproses pendaftaran pengguna baru
@app.route('/register', methods=['POST'])
def proses_register():
    data = request.get_json()
    username_input = data.get('username')
    password_input = data.get('password')

    conn = sqlite3.connect('pengguna.db')
    cursor = conn.cursor()

    try:
        # Mencoba memasukkan pengguna baru ke database
        cursor.execute('INSERT INTO users (username, password) VALUES (?, ?)', (username_input, password_input))
        conn.commit()
        conn.close()
        return jsonify({"status": "sukses", "pesan": "Registrasi berhasil!"})
    except sqlite3.IntegrityError:
        # Error ini terjadi jika username sudah ada di database (karena kolom username diset UNIQUE)
        conn.close()
        return jsonify({"status": "gagal", "pesan": "Username sudah digunakan! Pilih nama lain."})

# RUTE BARU: Menghitung total pengguna terdaftar untuk Dashboard
@app.route('/api/stats', methods=['GET'])
def ambil_statistik():
    conn = sqlite3.connect('pengguna.db')
    cursor = conn.cursor()
    
    # Menghitung jumlah baris di tabel users
    cursor.execute('SELECT COUNT(*) FROM users')
    total_users = cursor.fetchone()[0]
    
    conn.close()
    
    # Mengirimkan data jumlah asli ke frontend
    return jsonify({
        "status": "sukses",
        "total_pengguna": total_users
    })

# RUTE BARU: Mengambil seluruh daftar nama pengguna untuk tabel dashboard
@app.route('/api/users', methods=['GET'])
def ambil_semua_pengguna():
    conn = sqlite3.connect('pengguna.db')
    cursor = conn.cursor()
    
    # Mengambil ID dan Username saja
    cursor.execute('SELECT id, username FROM users')
    semua_user = cursor.fetchall()
    
    conn.close()
    
    # Mengubah hasil database menjadi format JSON (list of dictionaries)
    daftar_user = []
    for user in semua_user:
        daftar_user.append({
            "id": user[0],
            "username": user[1]
        })
        
    return jsonify({
        "status": "sukses",
        "data": daftar_user
    })

# RUTE BARU: Menghapus pengguna berdasarkan ID
@app.route('/api/users/<int:user_id>', methods=['DELETE'])
def hapus_pengguna(user_id):
    conn = sqlite3.connect('pengguna.db')
    cursor = conn.cursor()
    
    # Menghapus user berdasarkan id
    cursor.execute('DELETE FROM users WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()
    
    return jsonify({
        "status": "sukses",
        "pesan": "Pengguna berhasil dihapus!"
    })

# RUTE BARU: Mengubah nama pengguna berdasarkan ID (Fitur UPDATE)
@app.route('/api/users/<int:user_id>', methods=['PUT'])
def edit_pengguna(user_id):
    data = request.get_json()
    username_baru = data.get('username')

    if not username_baru:
        return jsonify({"status": "gagal", "pesan": "Nama pengguna tidak boleh kosong!"})

    conn = sqlite3.connect('pengguna.db')
    cursor = conn.cursor()

    try:
        # Menjalankan perintah SQL UPDATE
        cursor.execute('UPDATE users SET username = ? WHERE id = ?', (username_baru, user_id))
        conn.commit()
        conn.close()
        return jsonify({"status": "sukses", "pesan": "Username berhasil diperbarui!"})
    except sqlite3.IntegrityError:
        # Terjadi jika nama baru ternyata kembar dengan pengguna lain
        conn.close()
        return jsonify({"status": "gagal", "pesan": "Username sudah digunakan! Pilih nama lain."})

if __name__ == '__main__':
    setup_database()
    print("Server berjalan! Silakan buka file HTML Anda dan coba login.")
    app.run(debug=True, port=5000)