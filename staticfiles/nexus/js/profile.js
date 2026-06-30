// ==========================================================
// 1. GLOBALNI LISTENERI
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('focusin', (e) => {
        if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') {
            if (e.target.id !== 'emojiSearch') {
                window.lastActiveInput = e.target;
            }
        }
    });
    initUploadPreview();
});

document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.open-emoji-trigger');
    const picker = document.getElementById('add-post-emoji-picker') || document.getElementById('emoji-picker-wrapper');

    if (trigger) {
        window.toggleEmojiBox(e);
        return;
    }
    if (e.target.closest('#close-emoji-picker')) {
        window.resetEmojiPicker();
        return;
    }
    if (picker && !picker.classList.contains('hidden')) {
        if (!picker.contains(e.target) && !trigger) {
            window.resetEmojiPicker();
        }
    }
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const addModal = document.getElementById('addPostModal');
        if (addModal && !addModal.classList.contains('hidden')) {
            window.toggleAddPostModal();
        }
        window.resetEmojiPicker();
    }
});

// ==========================================================
// 2. TAB LOGIKA - FIX ZA FLEX/GRID CENTRIRANJE
// ==========================================================
window.switchTab = function (tab) {
    const sections = ['images', 'videos', 'saved'];

    sections.forEach(t => {
        const content = document.getElementById(`content-${t}`);
        const tabBtn = document.getElementById(`tab-${t}`);

        if (tabBtn) {
            if (t === tab) {
                tabBtn.classList.add('tab-active', 'text-white');
                tabBtn.classList.remove('text-white/40');
            } else {
                tabBtn.classList.remove('text-white/40');
                tabBtn.classList.remove('tab-active', 'text-white');
                tabBtn.classList.add('text-white/40');
            }
        }

        if (content) {
            if (t === tab) {
                content.classList.remove('hidden');
                content.style.removeProperty('display'); 
            } else {
                content.classList.add('hidden');
                content.style.removeProperty('display');
            }
        }
    });
};

// ==========================================================
// 3. RESET I MODAL LOGIKA
// ==========================================================
window.toggleAddPostModal = function (event) {
    if (event) event.preventDefault();
    const modal = document.getElementById('addPostModal');
    if (!modal) return;

    if (modal.classList.contains('hidden')) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
            const desc = document.getElementById('postDescription');
            if (desc) desc.focus();
        }, 100);
    } else {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
        resetAddPostForm();
    }
};

function resetAddPostForm() {
    const form = document.getElementById('add-post-form');
    if (form) form.reset();

    const previewContainer = document.getElementById('preview-container');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const mediaContent = document.getElementById('media-content');
    const uploadZone = document.getElementById('upload-zone');
    const infoText = document.getElementById('upload-text-info');

    if (previewContainer) previewContainer.classList.add('hidden');
    if (uploadPlaceholder) uploadPlaceholder.classList.remove('hidden');
    if (mediaContent) mediaContent.innerHTML = '';

    if (infoText) {
        infoText.innerText = "Slika: 10MB | Video: 100MB";
        infoText.classList.remove('text-red-600', 'font-bold', 'italic');
        infoText.classList.add('text-white-500/30');
    }

    if (uploadZone) {
        uploadZone.style.borderColor = 'rgba(30, 64, 175, 0.5)';
        uploadZone.style.boxShadow = 'none';
    }

    window.resetEmojiPicker();
    
    // Resetuj i globalno stanje muzike ako postoji fajl music_picker.js
    if (window.removeSelectedMusic) {
        window.removeSelectedMusic();
    }
}

// ==========================================================
// 4. FILTRACIJA, PREVIEW I SUBMIT
// ==========================================================
function initUploadPreview() {
    const fileInput = document.getElementById('fileInput');
    const previewContainer = document.getElementById('preview-container');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const uploadZone = document.getElementById('upload-zone'); 
    const mediaContent = document.getElementById('media-content');
    const removePreviewBtn = document.getElementById('remove-preview');
    const submitBtn = document.getElementById('final-submit-btn');
    const form = document.getElementById('add-post-form');
    const errorMsg = document.getElementById('error-msg');
    const infoText = document.getElementById('upload-text-info');

    if (fileInput) {
        fileInput.addEventListener('change', function () {
            const file = this.files[0];
            if (!file) return;

            // --- PROVERA VELIČINE FAJLA ---
            const isVideo = file.type.startsWith('video/');
            const fileSizeMB = file.size / (1024 * 1024);
            let limit = isVideo ? 100 : 10;

            if (fileSizeMB > limit) {
                if (errorMsg && infoText) {
                    infoText.classList.add('hidden');
                    errorMsg.innerText = `FAJL JE PREVELIK (${fileSizeMB.toFixed(1)}MB)`;
                    errorMsg.classList.remove('hidden');

                    if (uploadZone) uploadZone.classList.add('error-shake');

                    setTimeout(() => {
                        errorMsg.classList.add('hidden');
                        infoText.classList.remove('hidden');
                        if (uploadZone) uploadZone.classList.remove('error-shake');
                    }, 3000);
                }

                this.value = "";
                return;
            } else {
                if (errorMsg) errorMsg.classList.add('hidden');
                if (infoText) infoText.classList.remove('hidden');
            }

            // --- PREVIEW LOGIKA ---
            if (uploadPlaceholder) uploadPlaceholder.classList.add('hidden');
            if (previewContainer) previewContainer.classList.remove('hidden');

            if (mediaContent) {
                mediaContent.innerHTML = '';
                const el = document.createElement(isVideo ? 'video' : 'img');

                if (isVideo) {
                    const videoURL = URL.createObjectURL(file);
                    el.src = videoURL;
                    el.controls = true;
                    el.className = 'w-full h-full object-contain';
                    el.setAttribute('preload', 'metadata');
                    el.style.transform = 'translateZ(0)'; 
                    mediaContent.appendChild(el);
                } else {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        el.src = e.target.result;
                        el.className = 'w-full h-full object-contain';
                        mediaContent.appendChild(el);
                    };
                    reader.readAsDataURL(file);
                }
            }
        });
    }

    if (submitBtn && form) {
        submitBtn.addEventListener('click', () => {
            const hasFile = fileInput.files && fileInput.files.length > 0;

            // --- PROVERA: AKO NIJE SELEKTOVANA DATOTEKA ---
            if (!hasFile) {
                if (uploadZone) {
                    uploadZone.classList.add('error-shake');

                    if (errorMsg && infoText) {
                        infoText.classList.add('hidden');
                        errorMsg.innerText = "PRVO IZABERI DATOTEKU!";
                        errorMsg.classList.remove('hidden');
                    }

                    setTimeout(() => {
                        uploadZone.classList.remove('error-shake');
                        if (errorMsg && infoText) {
                            errorMsg.classList.add('hidden');
                            infoText.classList.remove('hidden');
                        }
                    }, 2000);
                }
                return; 
            }

            // --- ČIŠĆENJE RESURSA PRE SLANJA ---
            if (mediaContent) {
                const video = mediaContent.querySelector('video');
                if (video) {
                    video.pause();
                    video.removeAttribute('src');
                    video.load();
                    video.remove();
                }
            }

            // ==========================================================
            // SIGURNOSNO UBACIVANJE MUZIKE DIREKTNO PRED FORM.SUBMIT()
            // ==========================================================
            if (window.izabranaMuzikaGlobalno && window.izabranaMuzikaGlobalno.url) {
                // Pronađi postojeće skrivene inpute iz HTML-a
                const spotifyIdInput = document.getElementById('id_spotify_id_pesme');
                const spotifyNameInput = document.getElementById('id_spotify_naziv_pesme');

                // Popuni ih vrednostima iz globalnog stanja
                if (spotifyIdInput) spotifyIdInput.value = window.izabranaMuzikaGlobalno.url;
                if (spotifyNameInput) spotifyNameInput.value = window.izabranaMuzikaGlobalno.naziv;

                // Provera za uklanjanje originalnog zvuka
                // Napomena: Input 'ukloni_original_zvuk' već postoji u formi (checkbox)
            }

            // Vizuelna promena stanja dugmeta
            submitBtn.innerText = "SINKRONIZACIJA...";
            submitBtn.disabled = true;

            // Okidanje nativnog slanja forme kroz pretraživač
            form.submit();
        });
    }

    if (removePreviewBtn) {
        removePreviewBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            resetAddPostForm();
        });
    }
}


