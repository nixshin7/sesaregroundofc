// nexus/js/login.js

document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.querySelector('#loginForm');
    const usernameInput = document.querySelector('#username_input');
    const passwordInput = document.querySelector('#password_input');
    const toggleBtn = document.querySelector('#toggle_password');
    const eyeContainer = document.querySelector('#eye_container');
    const spinner = document.querySelector('#login_spinner');
    const glassCard = document.querySelector('.form-glass-card');

    // NOVO: Selektor za kontejner sa porukama
    const authMessages = document.querySelector('#auth-messages-container');

    // 1. LOGIKA ZA AUTOMATSKO NESTAJANJE PORUKA
    if (authMessages) {
        setTimeout(function () {
            // Dodajemo glatku tranziciju
            authMessages.style.transition = "opacity 1s ease, transform 1s ease";
            authMessages.style.opacity = "0";
            authMessages.style.transform = "translateY(-10px)"; // Blagi pokret na gore

            // Potpuno uklanjanje iz DOM-a nakon što izbledi
            setTimeout(function () {
                authMessages.remove();
            }, 1000);
        }, 4000); // 4 sekunde vidljivosti
    }

    // 2. FORM SUBMIT LOGIKA
    if (loginForm) {
        loginForm.addEventListener('submit', function () {
            // AKTIVACIJA SPINNERA I FEEDBACKA
            if (spinner) spinner.classList.add('active');
            if (glassCard) glassCard.classList.add('form-loading');

            // OBRADA PODATAKA
            if (usernameInput) usernameInput.value = usernameInput.value.toLowerCase().trim();

            // Zadržano po tvom zahtevu:
            if (passwordInput) passwordInput.value = passwordInput.value.toLowerCase().trim();

            // Onemogući dugme da se spreči duplo kliktanje
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.style.opacity = "0.7";
            }
        });
    }

    // 3. TOGGLE PASSWORD LOGIKA
    const eyeOpen = `<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M2.036 12.322a1.012 1.012 0 0 1 0-.644C3.301 7.697 7.234 4.5 12 4.5c4.766 0 8.699 3.197 9.964 7.178.07.22.07.456 0 .644-1.265 4.482-5.198 7.678-9.964 7.678-4.766 0-8.699-3.197-9.964-7.178Z" /><path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>`;
    const eyeClosed = `<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>`;

    if (passwordInput && toggleBtn) {
        passwordInput.addEventListener('input', function () {
            if (this.value.length > 0) {
                toggleBtn.style.opacity = "1";
                toggleBtn.style.pointerEvents = "auto";
            } else {
                toggleBtn.style.opacity = "0";
                toggleBtn.style.pointerEvents = "none";
            }
        });

        toggleBtn.addEventListener('click', function () {
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
            eyeContainer.innerHTML = isPassword ? eyeOpen : eyeClosed;
            this.classList.toggle('text-blue-400', isPassword);
        });
    }
});