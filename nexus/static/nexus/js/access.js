document.addEventListener('DOMContentLoaded', function () {
    const accessForm = document.querySelector('#accessForm');
    const passwordInput = document.querySelector('#password_input');
    const toggleBtn = document.querySelector('#toggle_password');
    const spinner = document.querySelector('#access_spinner');
    const glassCard = document.querySelector('.form-glass-card');
    const msgContainer = document.getElementById('auth-messages-container');

    // 1. SKLANJANJE PORUKA
    if (msgContainer) {
        setTimeout(() => {
            msgContainer.style.transition = "opacity 1s ease";
            msgContainer.style.opacity = "0";
            setTimeout(() => msgContainer.remove(), 1000);
        }, 4000);
    }

    // 2. SUBMIT LOGIKA
    if (accessForm) {
        accessForm.addEventListener('submit', function () {
            if (spinner) spinner.classList.add('active');
            if (glassCard) glassCard.classList.add('form-loading');

            const submitBtn = accessForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.style.opacity = "0.7";
                submitBtn.innerText = "SLANJE ZAHTEVA...";
            }
        });
    }

    // 3. PASSWORD TOGGLE LOGIKA
    if (passwordInput && toggleBtn) {
        const eyeOpenIcon = document.getElementById('eye_open');
        const eyeClosedIcon = document.getElementById('eye_closed');

        const updateEyeVisibility = () => {
            // Ako ima teksta u polju, prikaži oko
            if (passwordInput.value.length > 0) {
                toggleBtn.style.opacity = "1";
                toggleBtn.style.pointerEvents = "auto";
            } else {
                // Ako je prazno, sakrij ga (da ne stoji preko placeholder-a)
                toggleBtn.style.opacity = "0";
                toggleBtn.style.pointerEvents = "none";
            }
        };

        // Pokreni proveru odmah (u slučaju da browser sam popuni password)
        updateEyeVisibility();

        // Osluškuj kucanje
        passwordInput.addEventListener('input', updateEyeVisibility);

        toggleBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');

            if (isPassword) {
                // Mod: Vidljiva lozinka
                eyeClosedIcon.classList.add('hidden');
                eyeOpenIcon.classList.remove('hidden');
                this.classList.add('text-blue-400');
            } else {
                // Mod: Sakrivena lozinka (tačkice)
                eyeOpenIcon.classList.add('hidden');
                eyeClosedIcon.classList.remove('hidden');
                this.classList.remove('text-blue-400');
            }
        });
    }
});