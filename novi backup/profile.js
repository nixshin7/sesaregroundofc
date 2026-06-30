// ==========================================================
// 1. GLOBALNI LISTENERI
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    // Praćenje fokusa na input poljima
    document.addEventListener('focusin', (e) => {
        if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') {
            if (e.target.id !== 'emojiSearch') {
                window.lastActiveInput = e.target;
            }
        }
    });

    // Inicijalizacija preview-a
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
// 2. TAB LOGIKA
// ==========================================================
window.switchTab = function (tab) {
    const sections = ['images', 'videos', 'saved'];
    sections.forEach(t => {
        const content = document.getElementById(`content-${t}`);
        const tabBtn = document.getElementById(`tab-${t}`);
        if (tabBtn) {
            if (t === tab) {
                tabBtn.classList.add('tab-active', 'text-white', 'border-b-2', 'border-white');
                tabBtn.classList.remove('text-white/40');
            } else {
                tabBtn.classList.remove('tab-active', 'text-white', 'border-b-2', 'border-white');
                tabBtn.classList.add('text-white/40');
            }
        }
        if (content) {
            if (t === tab) {
                content.classList.remove('hidden');
                content.style.setProperty('display', 'grid', 'important');
            } else {
                content.classList.add('hidden');
                content.style.setProperty('display', 'none', 'important');
            }
        }
    });
};

// ==========================================================
// 4. MODAL NOVE OBJAVE (Add Post)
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
    if (previewContainer) previewContainer.classList.add('hidden');
    if (uploadPlaceholder) uploadPlaceholder.classList.remove('hidden');
    if (mediaContent) mediaContent.innerHTML = '';
    window.resetEmojiPicker();
}

function initUploadPreview() {
    const fileInput = document.getElementById('fileInput');
    const previewContainer = document.getElementById('preview-container');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const mediaContent = document.getElementById('media-content');
    const removePreviewBtn = document.getElementById('remove-preview');
    const submitBtn = document.getElementById('final-submit-btn');
    const form = document.getElementById('add-post-form');

    // Naš ciljani okvir
    const uploadZone = document.getElementById('upload-zone');

    if (fileInput) {
        fileInput.addEventListener('change', function () {
            // Ako je odabrao fajl, vraćamo originalnu plavu boju
            if (uploadZone) {
                uploadZone.style.borderColor = 'rgba(30, 64, 175, 0.5)'; // Tvoja originalna border-blue-900/50
                uploadZone.style.boxShadow = 'none';
            }

            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                const isVideo = file.type.startsWith('video/');
                reader.onload = function (e) {
                    if (uploadPlaceholder) uploadPlaceholder.classList.add('hidden');
                    if (previewContainer) previewContainer.classList.remove('hidden');
                    if (mediaContent) {
                        mediaContent.innerHTML = '';
                        const el = document.createElement(isVideo ? 'video' : 'img');
                        el.src = e.target.result;
                        el.className = 'w-full h-full object-contain';
                        if (isVideo) el.controls = true;
                        mediaContent.appendChild(el);
                    }
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (submitBtn && form) {
        submitBtn.addEventListener('click', () => {
            if (!fileInput.files || !fileInput.files.length) {
                // 1. Vizuelno upozorenje (Crveni border i sjaj)
                if (uploadZone) {
                    uploadZone.style.borderColor = '#ff0000';
                    uploadZone.style.boxShadow = '0 0 15px rgba(255, 0, 0, 0.3)';

                    // Shake animacija (drmanje)
                    uploadZone.animate([
                        { transform: 'translateX(0px)' },
                        { transform: 'translateX(-5px)' },
                        { transform: 'translateX(5px)' },
                        { transform: 'translateX(-5px)' },
                        { transform: 'translateX(5px)' },
                        { transform: 'translateX(0px)' }
                    ], {
                        duration: 300,
                        iterations: 1
                    });

                    // 2. RESET NAKON 2 SEKUNDE
                    setTimeout(() => {
                        // Vraćamo na originalnu plavu boju iz tvog HTML-a (border-blue-900/50)
                        uploadZone.style.borderColor = 'rgba(30, 64, 175, 0.5)';
                        uploadZone.style.boxShadow = 'none';
                    }, 1500); // 1500ms = 2 sekunde
                }
                return; // Prekida proces slanja
            }

            // Ako je fajl tu, šalji formu
            submitBtn.innerText = "SINKRONIZACIJA...";
            submitBtn.disabled = true;
            submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
            form.submit();
        });
    }

    // Ostatak tvoje funkcije (removePreviewBtn itd.) ostaje isti...
    if (removePreviewBtn) {
        removePreviewBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            resetAddPostForm();
            // Resetuj i boju ako je ostala crvena
            if (uploadZone) {
                uploadZone.style.borderColor = 'rgba(30, 64, 175, 0.5)';
                uploadZone.style.boxShadow = 'none';
            }
        });
    }
}



