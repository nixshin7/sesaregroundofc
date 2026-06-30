import { closePostModal } from './ui.js';
import { closeZoom } from './zoom.js';
import { closeDeleteModal } from './delete.js';

// ==========================================================
// ESCAPE TASTER LOGIKA
// ==========================================================

export function initEscapeListener() {
    // Dodajemo 'true' na kraju (capture phase) da presretnemo event pre browsera
    document.addEventListener('keydown', function (event) {
        // Proveravamo da li je pritisnut Escape taster
        if (event.key === "Escape" || event.keyCode === 27) {

            // 1. Prioritet: Zatvori Zoom ako je otvoren
            const zoomOverlay = document.getElementById('zoom-overlay');
            if (zoomOverlay && !zoomOverlay.classList.contains('hidden')) {
                event.preventDefault(); // Sprečava bagove sa fokusom
                event.stopImmediatePropagation(); // Zaustavlja ostale skripte
                closeZoom();
                return;
            }

            // 2. Prioritet: Zatvori Delete potvrdu
            const deleteModal = document.getElementById('delete-confirm-modal');
            if (deleteModal && !deleteModal.classList.contains('hidden')) {
                event.preventDefault();
                event.stopImmediatePropagation();
                closeDeleteModal();
                return;
            }

            // 3. Zatvori glavni modal
            const modalToggle = document.getElementById('post-modal');
            if (modalToggle && modalToggle.checked) {
                event.preventDefault();
                // Ovde ne moramo stopPropagation jer je poslednji u nizu
                closePostModal();
            }
        }
    }, true); // Ovo 'true' je ključno za prioritet presretanja

    console.log("⌨️ Escape listener inicijalizovan.");
}