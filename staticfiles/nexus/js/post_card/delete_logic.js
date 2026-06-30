// DODAJEMO SAMO OVAJ IMPORT NA VRH (da bi brisanje znalo da zatvori modal)
import { closePostModal } from './ui_logic.js';

export function showDeleteConfirmation(dbId) {
    const modal = document.getElementById('delete-confirm-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        modal.style.zIndex = "999999";
    }
    const confirmBtn = document.getElementById('confirm-delete-btn');
    if (confirmBtn) {
        confirmBtn.onclick = async () => {
            const success = await handleDeletePost(dbId);
            if (success) {
                closeDeleteModal();
                // Sada će ova funkcija raditi jer smo je gore uvezli
                if (typeof closePostModal === 'function') closePostModal();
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
        console.error("Fetch greška:", error);
        return false;
    }
}