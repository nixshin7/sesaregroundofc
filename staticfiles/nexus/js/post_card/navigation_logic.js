import { closeZoom, closePostModal } from './ui_logic.js';
import { closeDeleteModal } from './delete_logic.js';

/**
 * Upravlja zatvaranjem svih otvorenih elemenata putem Escape tastera
 */
export function initGlobalEscapeListener() {
    document.addEventListener('keydown', (event) => {
        if (event.key === "Escape" || event.keyCode === 27) {

            // 1. Zoom/Fullscreen ima najveći prioritet
            const zoomOverlay = document.getElementById('zoom-overlay');
            if (zoomOverlay && !zoomOverlay.classList.contains('hidden')) {
                closeZoom();
                return;
            }

            // 2. Modal za potvrdu brisanja (uvek je "iznad" glavnog modala)
            const deleteModal = document.getElementById('delete-confirm-modal');
            if (deleteModal && !deleteModal.classList.contains('hidden')) {
                closeDeleteModal();
                return;
            }

            // 3. Glavni modal objave
            const modalToggle = document.getElementById('post-modal');
            if (modalToggle && modalToggle.checked) {
                closePostModal();
            }
        }
    });
}