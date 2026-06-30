/**
 * Handle restricted access to Admin Panel
 * @param {HTMLElement} element - The clicked menu item
 */
function denyAdminAccess(element) {
    const icon = element.querySelector('svg');
    const textSpan = element.querySelector('#admin-text');

    if (!icon || !textSpan) return;

    const originalText = "Admin Panel";
    const warningText = "Samo Admini Grupe! ";

    // Add animation and change colors
    icon.classList.add('animate-shake');
    textSpan.innerText = warningText;
    textSpan.classList.add('text-red-500');
    textSpan.classList.remove('text-white');

    // Reset after 700ms
    setTimeout(() => {
        icon.classList.remove('animate-shake');
        textSpan.innerText = originalText;
        textSpan.classList.remove('text-red-500');
        textSpan.classList.add('text-white');
    }, 700);
}

// ==========================================================
// NOTIFICATIONS LOGIC (Read, Close & Clear All)
// ==========================================================
document.addEventListener('DOMContentLoaded', function () {
    const notifBtn = document.querySelector('.notif-btn');
    const closeNotifBtn = document.querySelector('.notifications-dropdown-content label.btn-circle');
    const clearAllBtn = document.getElementById('clear-all-notifs');
    const notifList = document.querySelector('.notifications-dropdown-content ul.menu');

    // --- 1. LOGIKA ZA MARK AS READ (Klik na zvonce) ---
    if (notifBtn) {
        notifBtn.addEventListener('click', function () {
            const badge = this.querySelector('.notif-badge');

            if (badge) {
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

                fetch('/notifications/read/', {
                    method: 'POST',
                    headers: {
                        'X-CSRFToken': csrfToken,
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                }).then(response => {
                    if (response.ok) {
                        badge.style.transition = 'opacity 0.3s ease';
                        badge.style.opacity = '0';
                        setTimeout(() => badge.remove(), 300);
                    }
                }).catch(error => {
                    console.error('Greška prilikom ažuriranja:', error);
                });
            }
        });
    }

    // --- 2. LOGIKA ZA ZATVARANJE NA X (Mobilni) ---
    if (closeNotifBtn) {
        closeNotifBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            // Blur uklanja fokus i zatvara DaisyUI dropdown
            if (document.activeElement) {
                document.activeElement.blur();
            }
        });
    }

    // --- 3. LOGIKA ZA BRISANJE SVIH OBAVEŠTENJA (Bez refresha) ---
    if (clearAllBtn && notifList) {
        clearAllBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

            fetch('/notifications/clear/', { // Proveri da li je ovo tačan URL u urls.py
                method: 'POST',
                headers: {
                    'X-CSRFToken': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest'
                }
            }).then(response => {
                if (response.ok) {
                    // Animacija nestajanja liste
                    notifList.style.transition = 'opacity 0.3s ease';
                    notifList.style.opacity = '0';

                    setTimeout(() => {
                        // Prikazujemo "prazno stanje"
                        notifList.innerHTML = `
                            <li class="py-32 flex flex-col items-center justify-center opacity-20">
                                <span class="material-icons text-5xl mb-4">notifications_off</span>
                                <span class="mono-text text-[9px] uppercase tracking-[0.4em]">Sistem nema zapisa</span>
                            </li>
                        `;
                        notifList.style.opacity = '1';

                        // Uklanjamo bedž sa zvonca ako je ostao
                        const badge = document.querySelector('.notif-badge');
                        if (badge) badge.remove();
                    }, 300);
                }
            }).catch(error => {
                console.error('Greška prilikom brisanja:', error);
            });
        });
    }
});