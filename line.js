document.addEventListener('DOMContentLoaded', () => {
    // === 1. FITUR LIHAT/SEMBUNYIKAN PASSWORD ===
    const passwordInput = document.getElementById('password');
    const togglePasswordIcon = document.getElementById('togglePassword');

    if (togglePasswordIcon && passwordInput) {
        togglePasswordIcon.addEventListener('click', function () {
            // Ubah tipe input antara 'password' dan 'text'
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);

            // Ganti ikon FontAwesome antara mata terbuka dan tertutup
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }

    // === 2. PENANGANAN SUBMIT FORM & PESAN ERROR ===
    const loginForm = document.getElementById('loginform');
    const errorMessage = document.getElementById('error-message');
    const usernameInput = document.getElementById('Username');

    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault(); // Mencegah halaman refresh otomatis saat tombol diklik

            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();

            // Contoh validasi sederhana di sisi pengguna (client-side)
            if (username === "" || password === "") {
                showError("Username dan Password tidak boleh kosong!");
            } else {
                // Hapus pesan error jika validasi berhasil
                hideError();
                
                // Mengirim data ke server Python (Flask berjalan di port 5000)
        fetch('http://127.0.0.1:5000/login', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        username: username,
        password: password
    })
})
.then(response => response.json())
.then(data => {
    if (data.status === "sukses") {
        // Menyimpan nama pengguna ke memori browser (localStorage)
        localStorage.setItem('usernameAktif', username);
        
        // Mengalihkan halaman secara otomatis ke dashboard
        window.location.href = "dashboard.html";
    } else {
        showError(data.pesan);
    }
})
.catch(error => {
    showError("Gagal terhubung ke server. Pastikan Python sedang berjalan.");
});
            }
        });
    }

    // Fungsi bantuan untuk memunculkan pesan error
    function showError(message) {
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
        }
    }

    // Fungsi bantuan untuk menyembunyikan pesan error
    function hideError() {
        if (errorMessage) {
            errorMessage.textContent = '';
            errorMessage.style.display = 'none';
        }
    }
});