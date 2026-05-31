document.addEventListener('DOMContentLoaded', () => {
    // Keamanan Dasar Dashboard
    const username = localStorage.getItem('usernameAktif');
    if (!username) {
        alert("Akses ditolak!");
        window.location.href = "index.html"; 
        return;
    }
    document.getElementById('namaUser').textContent = username;

    // Logika tombol Logout
    document.getElementById('btnLogout').addEventListener('click', () => {
        localStorage.removeItem('usernameAktif');
        window.location.href = "index.html";
    });

    // Jalankan muat data pertama kali
    muatUlangData();
});

const tabelPengguna = document.getElementById('tabelPengguna');

// 1. FUNGSI MEMUAT DATA TABEL DAN STATISTIK
function muatUlangData() {
    fetch('http://127.0.0.1:5000/api/stats')
    .then(response => response.json())
    .then(data => {
        if (data.status === "sukses") {
            document.getElementById('totalPengguna').textContent = data.total_pengguna + " Orang";
        }
    });

    if (tabelPengguna) {
        fetch('http://127.0.0.1:5000/api/users')
        .then(response => response.json())
        .then(data => {
            if (data.status === "sukses") {
                tabelPengguna.innerHTML = ""; 
                
                data.data.forEach((user, index) => {
                    const barisBaru = `
                        <tr>
                            <td>${index + 1}</td>
                            <td><strong>${user.username}</strong></td>
                            <td><span style="background: #dcfce7; color: #15803d; padding: 4px 10px; border-radius: 50px; font-size: 12px; font-weight: bold;">Aktif</span></td>
                            <td>
                                <div style="display: flex; gap: 8px;">
                                    <button onclick="bukaModalEdit(${user.id}, '${user.username}')" style="background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 13px; display: flex; align-items: center; gap: 5px;">
                                        <i class="fa-solid fa-user-pen"></i> Edit
                                    </button>
                                    <button onclick="eksekusiHapus(${user.id}, '${user.username}')" style="background: #fee2e2; color: #ef4444; border: 1px solid #fca5a5; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 13px; display: flex; align-items: center; gap: 5px;">
                                        <i class="fa-solid fa-trash-can"></i> Hapus
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                    tabelPengguna.innerHTML += barisBaru;
                });
            }
        });
    }
}

// 2. FUNGSI LOGIKA HAPUS DATA
window.eksekusiHapus = function(id, username) {
    if (confirm(`Apakah Anda yakin ingin menghapus akun "${username}"?`)) {
        fetch(`http://127.0.0.1:5000/api/users/${id}`, { method: 'DELETE' })
        .then(response => response.json())
        .then(data => {
            if (data.status === "sukses") {
                alert("Akun berhasil dihapus!");
                muatUlangData();
            }
        });
    }
}

// 3. FUNGSI MODAL UPDATE (EDIT) DATA - VERSI AMAN & ANTI-NULL
window.bukaModalEdit = function(id, usernameLama) {
    // Mengambil elemen secara langsung saat tombol diklik
    const modal = document.getElementById('modalEdit');
    const inputId = document.getElementById('editUserId');
    const inputNama = document.getElementById('editUsernameInput');

    if (modal && inputId && inputNama) {
        inputId.value = id;
        inputNama.value = usernameLama;
        modal.style.display = "flex"; // Memunculkan modal ke tengah layar
    } else {
        alert("Error: Elemen modal tidak ditemukan di HTML!");
    }
}

window.tutupModalEdit = function() {
    const modal = document.getElementById('modalEdit');
    if (modal) modal.style.display = "none";
}

window.simpanPerubahanUsername = function() {
    const id = document.getElementById('editUserId').value;
    const usernameBaru = document.getElementById('editUsernameInput').value.trim();

    if (usernameBaru === "") {
        alert("Nama pengguna tidak boleh kosong!");
        return;
    }

    fetch(`http://127.0.0.1:5000/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameBaru })
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === "sukses") {
            alert(data.pesan);
            window.tutupModalEdit();
            muatUlangData(); // Segarkan isi tabel
        } else {
            alert(data.pesan);
        }
    })
    .catch(error => {
        alert("Gagal terhubung ke server untuk mengedit data.");
    });
}