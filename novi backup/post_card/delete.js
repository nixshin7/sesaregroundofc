import { closePostModal } from './ui.js';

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
        confirmBtn.onclick = async () => {
            const success = await handleDeletePost(dbId);
            if (success) {
                closeDeleteModal();
                closePostModal();
                location.reload();
            } else {
                alert("Greška prilikom brisanja.");
                closeDeleteModal();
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

export async function handleDeletePost(dbId) {
    // --- DEO ZA OTKLJUČAVANJE VIDEO FAJLA (FIX ZA WINERROR 32) ---
    // Tražimo video element unutar glavnog modala. 
    // Proveri da li ti je ID modala 'postModal' ili 'post-modal' (prilagodio sam tvom ranijem opisu)
    const activeVideo = document.querySelector('video');

    if (activeVideo) {
        activeVideo.pause();
        activeVideo.src = ""; // Ovo prekida vezu browsera sa fajlom na SSD-u
        activeVideo.load();
    }

    // Kratka pauza da Windows stigne da "pusti" fajl pre fetch-a
    await new Promise(resolve => setTimeout(resolve, 300));
    // ------------------------------------------------------------

    const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]')?.value;
    try {
        const response = await fetch(`/delete-post/${dbId}/`, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrftoken,
                'X-Requested-With': 'XMLHttpRequest'
            }
        });
        const data = await response.json();
        return data.status === 'deleted';
    } catch (error) {
        return false;
    }
}