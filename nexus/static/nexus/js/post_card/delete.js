import { closePostModal } from './ui.js';

// Pomoćna funkcija za CSRF (ako zatreba sigurnija varijanta)
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// ==========================================================
// FUNKCIJE ZA BRISANJE
// ==========================================================

export function showDeleteConfirmation(dbId) {
    const modal = document.getElementById('delete-confirm-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    const confirmBtn = document.getElementById('confirm-delete-btn');
    if (confirmBtn) {
        // Svaki put resetujemo UI kad se otvori modal
        resetDeleteUI();

        confirmBtn.onclick = async () => {
            const success = await handleDeletePost(dbId);

            if (success) {
                // BITNO: Ovde NE pozivamo closeDeleteModal() niti closePostModal()
                // Modal stoji kao štit dok se stranica ne osveži
                location.reload();
            } else {
                // Samo ako NE uspe, onda resetujemo UI da može da proba opet
                alert("Greška prilikom brisanja.");
            }
        };
    }
}

export function closeDeleteModal() {
    const modal = document.getElementById('delete-confirm-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

/**
 * Resetuje vizuelno stanje modala (spinner, dugme, progres bar)
 * Korišćenje GPU transformacija za zero-lag
 */
function resetDeleteUI() {
    const btn = document.getElementById('confirm-delete-btn');
    const spinner = document.getElementById('delete-spinner');
    const modalWin = document.querySelector('.sl-window');
    const progressBar = document.getElementById('delete-progress-bar');

    if (btn) {
        btn.disabled = false;
        btn.innerText = "POTVRDI BRISANJE";
    }
    if (spinner) spinner.classList.remove('active');
    if (modalWin) modalWin.classList.remove('form-loading');

    if (progressBar) {
        progressBar.style.width = '100%'; // Mora biti 100% jer scaleX radi od te širine
        progressBar.style.transform = 'scaleX(0)';
    }
}

export async function handleDeletePost(dbId) {
    // Selektujemo elemente za animaciju
    const btn = document.getElementById('confirm-delete-btn');
    const spinner = document.getElementById('delete-spinner');
    const modalWin = document.querySelector('.sl-window');
    const progressBar = document.getElementById('delete-progress-bar');

    // 1. VIZUELNA AKTIVACIJA (GPU OPTIMIZOVANO)
    if (btn) {
        btn.disabled = true;
        btn.innerText = "PROCEDURA...";
    }
    if (spinner) spinner.classList.add('active');
    if (modalWin) modalWin.classList.add('form-loading');

    // Progres bar skače na 70% koristeći GPU (scaleX)
    if (progressBar) {
        progressBar.style.width = '100%';
        progressBar.style.transform = 'scaleX(0.7)';
    }

    // --- DEO ZA OTKLJUČAVANJE VIDEO FAJLA (FIX ZA WINERROR 32) ---
    const activeVideo = document.querySelector('video');
    if (activeVideo) {
        activeVideo.pause();
        activeVideo.removeAttribute('src'); // Čisti src atribut radi sigurnosti
        activeVideo.src = "";
        activeVideo.load();
    }

    // Kratka pauza da hardver i OS "puste" fajl
    await new Promise(resolve => setTimeout(resolve, 400));
    // ------------------------------------------------------------

    const csrftoken = getCookie('csrftoken') || document.querySelector('[name=csrfmiddlewaretoken]')?.value;

    try {
        const response = await fetch(`/delete-post/${dbId}/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrftoken,
                'X-Requested-With': 'XMLHttpRequest'
            }
        });

        const data = await response.json();

        if (data.status === 'deleted') {
            // Progres bar ide na 100% preko GPU
            if (progressBar) progressBar.style.transform = 'scaleX(1)';
            return true;
        } else {
            resetDeleteUI();
            return false;
        }
    } catch (error) {
        console.error("Greška:", error);
        resetDeleteUI();
        return false;
    }
}

// Izbacivanje funkcije na globalni nivo da bi onclick u HTML-u radio
window.closeDeleteModal = closeDeleteModal;