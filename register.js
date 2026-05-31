document.addEventListener('DOMContentLoaded', () => {
    // 1. Fitur Lihat Password di halaman Register
    const passwordInput = document.getElementById('regPassword');
    const togglePasswordIcon = document.getElementById('toggleRegPassword');

    if (togglePasswordIcon && passwordInput) {
        togglePasswordIcon.addEventListener('click', function () {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }


    // 2. Submit Form Registrasi ke Python
    const registerForm = document.getElementById('registerform');
    const errorMessage = document.getElementById('error-message');
    const usernameInput = document.getElementById('regUsername');

    if (registerForm) {
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();

            // Kirim data ke rute baru /register di server Python
            fetch('http://127.0.0.1:5000/register', {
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
                    alert("Registrasi Berhasil! Silakan login.");
                    window.location.href = "line.html"; // Lempar pengguna ke halaman login
                } else {
                    showError(data.pesan); // Tampilkan error jika username sudah dipakai
                }
            })
            .catch(error => {
                showError("Gagal terhubung ke server.");
            });
        });
    }

    function showError(message) {
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.style.display = 'block';
        }
    }
});