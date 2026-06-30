import { setActivePostId, setCurrentMediaType } from './utils.js';
import { toggleZoom, closeZoom } from './zoom.js';
import { showDeleteConfirmation } from './delete.js';
import { loadComments } from './comments.js';
import { registerView } from './actions.js';

// Globalna promenljiva za muziku - živi izvan funkcija
let modalAudio = null;

export { closeZoom };

const elements = {
    get modalToggle() { return document.getElementById('post-modal'); },
    get modalBox() { return document.querySelector('.modal-box'); },
    get mediaContainer() { return document.getElementById('post-media-content') || document.getElementById('modal-media-wrap'); },
    get authorName() { return document.getElementById('modal-author-name'); },
    get authorPic() { return document.getElementById('modal-author-pic'); },
    get postTitle() { return document.getElementById('modal-post-title'); },
    get titleWrapper() { return document.getElementById('modal-post-title-wrapper'); },
    get postDate() { return document.getElementById('modal-post-date'); },
    get mainGrid() { return document.querySelector('.nexus-feed-container'); }
};

// --- FIX ZA INICIJALNO STANJE ---
(function initModalReset() {
    const mt = document.getElementById('post-modal');
    if (mt) mt.checked = false;
    document.body.style.overflow = '';
})();

// --- FIX ZA X DUGME (label[for="post-modal"]) ---
// X dugme je <label for="post-modal">, pa samo "otčekira" checkbox preko CSS-a,
// ali nikad ne zove closePostModal(). Ovaj listener hvata SVAKU promenu
// checkbox-a (X klik, programski .checked = false, itd.) i osigurava
// da se closePostModal() uvek pravilno pozove kad se modal zatvori.
document.addEventListener('DOMContentLoaded', () => {
    const modalToggle = document.getElementById('post-modal');
    if (modalToggle) {
        modalToggle.addEventListener('change', function () {
            if (!this.checked) {
                closePostModal();
            }
        });
    }
});

function startTrackPreview(musicId) {
    // Zovemo NAS backend (ne Deezer direktno) - izbegavamo CORS
    fetch(`/get-track-preview/${musicId}/`)
        .then(res => res.json())
        .then(data => {
            if (!data.preview) return;

            modalAudio = new Audio(data.preview);
            modalAudio.loop = true;
            modalAudio.volume = 0.5;

            // Pokusaj odmah da pustis (radi ako je jos "u senci" klika koji je otvorio modal)
            modalAudio.play().catch(() => {
                // Browser je blokirao autoplay - sacekaj sledeci klik korisnika
                const playHandler = () => {
                    if (modalAudio) modalAudio.play().catch(e => console.log("Ne mogu da pustim audio:", e));
                    document.removeEventListener('click', playHandler);
                };
                document.addEventListener('click', playHandler, { once: true });
            });
        })
        .catch(err => console.error("Greška pri dohvatanju preview-a sa servera:", err));
}

export function openPostModal(url, type, desc, dbId, authorName, authorPic, profileUrl, date, isOwner, targetCommentId = null, musicId = null, musicName = null, removeOriginalAudio = false) {
    setActivePostId(dbId);
    setCurrentMediaType(type);

    // 1. Zaustavi staru muziku
    if (modalAudio) { modalAudio.pause(); modalAudio = null; }

    // 2. Ako postoji ID pesme, pokreni preview (ne blokira otvaranje modala)
    if (musicId && musicId !== 'None' && musicId !== '') {
        startTrackPreview(musicId);
    }

    if (window.AudioContext || window.webkitAudioContext) {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    requestAnimationFrame(() => {
        if (elements.authorName) elements.authorName.textContent = authorName;
        if (elements.authorPic) elements.authorPic.src = authorPic;
        if (elements.postDate) elements.postDate.textContent = date || "";

        if (elements.postTitle && elements.titleWrapper) {
            let cleanDesc = desc ? String(desc).trim() : "";
            if (!cleanDesc || cleanDesc === "None") cleanDesc = "BEZ NASLOVA";
            elements.postTitle.textContent = cleanDesc.length > 120 ? cleanDesc.substring(0, 120) + "..." : cleanDesc.toUpperCase();
            elements.titleWrapper.classList.remove('hidden');
            elements.titleWrapper.style.display = 'block';
        }

        if (elements.modalToggle) elements.modalToggle.checked = true;
        if (elements.mainGrid) elements.mainGrid.style.pointerEvents = 'none';
        document.body.style.overflow = 'hidden';

        const profLink = document.getElementById('modal-profile-link');
        const profLinkName = document.getElementById('modal-profile-link-name');
        if (profLink) profLink.href = profileUrl;
        if (profLinkName) profLinkName.href = profileUrl;
    });

    const cardCount = document.getElementById(`like-count-${dbId}`)?.textContent || '0';
    const isLiked = document.getElementById(`like-icon-${dbId}`)?.textContent === 'favorite';
    const isSaved = document.getElementById(`save-icon-${dbId}`)?.textContent === 'bookmark';

    document.getElementById('modal-like-icon').textContent = isLiked ? 'favorite' : 'favorite_border';
    document.getElementById('modal-save-icon').textContent = isSaved ? 'bookmark' : 'bookmark_border';
    document.getElementById('modal-like-count').textContent = cardCount;

    const mediaContainer = elements.mediaContainer;
    if (!mediaContainer) return;

    while (mediaContainer.firstChild) mediaContainer.removeChild(mediaContainer.firstChild);

    const runMedia = () => {
        const deleteBtnHTML = isOwner ? `
            <button id="modal-delete-btn-media" class="control-btn border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white">
                <span class="material-icons text-xl">delete</span>
            </button>` : '';

        if (type === 'video') {
            mediaContainer.innerHTML = `
                <div class="video-wrapper relative w-full h-full flex items-center justify-center bg-black">
                    <video id="modal-main-video" src="${url}" preload="auto" loop playsinline crossorigin="anonymous" 
                        class="max-w-full max-h-full w-auto h-auto object-contain opacity-0 transition-opacity duration-300"></video>
                    <div id="modal-video-loader" class="absolute inset-0 flex items-center justify-center bg-black">
                        <span class="loading loading-spinner loading-lg text-[#1e40af]"></span>
                    </div>
                    <div class="video-slider-container absolute bottom-0 left-0 w-full p-4 z-20">
                        <input type="range" id="modal-video-slider" class="video-slider w-full" min="0" max="100" value="0">
                    </div>
                </div>
            `;
            const template = document.getElementById('video-controls-template');
            const clone = template.content.cloneNode(true);
            if (isOwner) {
                const placeholder = clone.querySelector('.delete-btn-placeholder');
                if (placeholder) placeholder.innerHTML = deleteBtnHTML;
            }
            mediaContainer.appendChild(clone);

            const v = document.getElementById('modal-main-video');
            const loader = document.getElementById('modal-video-loader');
            const slider = document.getElementById('modal-video-slider');

            // Ako je izabrana muzika treba da zameni original zvuk - mutuj video
            if (removeOriginalAudio) {
                v.muted = true;
            }

            if (slider) {
                slider.onclick = (e) => e.stopPropagation();
                slider.oninput = () => { v.currentTime = (slider.value / 100) * v.duration; };
            }

            v.oncanplay = () => {
                v.play().then(() => {
                    requestAnimationFrame(() => {
                        v.classList.remove('opacity-0');
                        if (loader) loader.classList.add('hidden');
                    });
                });
            };

            document.getElementById('modal-play-btn').onclick = (e) => {
                e.stopPropagation();
                if (v.paused) {
                    v.play();
                    if (modalAudio) modalAudio.play().catch(() => {});
                    e.currentTarget.innerHTML = '<span class="material-icons">pause</span>';
                } else {
                    v.pause();
                    if (modalAudio) modalAudio.pause();
                    e.currentTarget.innerHTML = '<span class="material-icons">play_arrow</span>';
                }
            };

            document.getElementById('modal-mute-btn').onclick = (e) => {
                e.stopPropagation();
                // Ako postoji zamenska muzika, mute dugme kontrolise NJU, ne original (jer je original vec mutovan)
                if (modalAudio) {
                    modalAudio.muted = !modalAudio.muted;
                    e.currentTarget.innerHTML = `<span class="material-icons">${modalAudio.muted ? 'volume_off' : 'volume_up'}</span>`;
                } else {
                    v.muted = !v.muted;
                    e.currentTarget.innerHTML = `<span class="material-icons">${v.muted ? 'volume_off' : 'volume_up'}</span>`;
                }
            };

            v.ontimeupdate = () => {
                if (!v.duration || !slider) return;
                const progress = (v.currentTime / v.duration) * 100;
                slider.value = progress;
                slider.style.setProperty('--value', `${progress}%`);
            };
        } else {
            mediaContainer.innerHTML = `<img id="modal-main-img" src="${url}" class="w-full h-full object-contain opacity-0 transition-opacity duration-300">`;
            const template = document.getElementById('image-controls-template');
            if (template) {
                const clone = template.content.cloneNode(true);
                if (isOwner) {
                    const placeholder = clone.querySelector('.delete-btn-placeholder');
                    if (placeholder) placeholder.innerHTML = deleteBtnHTML;
                }
                mediaContainer.appendChild(clone);
            }
            const img = document.getElementById('modal-main-img');
            img.onload = () => img.classList.remove('opacity-0');
        }

        // --- ZAJEDNIČKA LOGIKA ZA KONTROLE (TRI TAČKE) ---
        const toggleBtn = document.getElementById('controls-toggle-btn');
        const actionsMenu = document.getElementById('modal-actions-menu');
        const wrapper = document.getElementById('modal-controls-wrapper');

        if (toggleBtn && actionsMenu) {
            toggleBtn.onclick = (e) => {
                e.stopPropagation();
                if (actionsMenu.classList.contains('active')) {
                    actionsMenu.classList.remove('active');
                    actionsMenu.classList.add('force-hidden');
                } else {
                    actionsMenu.classList.remove('force-hidden');
                    actionsMenu.classList.add('active');
                }
            };
        }

        if (wrapper) {
            wrapper.onmouseleave = () => {
                actionsMenu.classList.remove('force-hidden');
                actionsMenu.classList.remove('active');
            };
        }

        mediaContainer.onclick = (e) => {
            if (!e.target.closest('#modal-controls-wrapper')) {
                const menu = document.getElementById('modal-actions-menu');
                if (menu) menu.classList.remove('active', 'force-hidden');
            }
        };

        // --- ZOOM & DELETE ---
        const zBtn = document.getElementById('modal-zoom-btn');
        const dBtn = document.getElementById('modal-delete-btn-media');
        const mainMedia = document.getElementById(type === 'video' ? 'modal-main-video' : 'modal-main-img');

        const handleMediaClick = (e) => {
            if (e.target.closest('#modal-controls-wrapper') || e.target.closest('.video-slider-container')) return;
            e.stopPropagation();
            const videoElem = document.getElementById('modal-main-video');
            const time = videoElem ? videoElem.currentTime : 0;
            toggleZoom(url, type, time, removeOriginalAudio);
        };

        if (mainMedia) mainMedia.onclick = handleMediaClick;
        if (zBtn) zBtn.onclick = (e) => {
            e.stopPropagation();
            const v = document.getElementById('modal-main-video');
            toggleZoom(url, type, v ? v.currentTime : 0, removeOriginalAudio);
        };

        if (dBtn) {
            dBtn.onclick = (e) => {
                e.preventDefault(); e.stopPropagation();
                const v = document.getElementById('modal-main-video');
                if (v) v.pause();
                showDeleteConfirmation(dbId);
            };
        }

        loadComments(type, dbId, targetCommentId);
    };

    if (window.requestIdleCallback) window.requestIdleCallback(runMedia);
    else setTimeout(runMedia, 16);
}

export function closePostModal() {
    closeZoom();

    // ČIŠĆENJE MUZIKE
    if (modalAudio) {
        modalAudio.pause();
        modalAudio.currentTime = 0;
        modalAudio = null;
    }

    const v = document.getElementById('modal-main-video');
    if (v) { v.pause(); v.src = ""; v.load(); v.remove(); }
    if (elements.modalToggle) elements.modalToggle.checked = false;
    if (elements.mainGrid) elements.mainGrid.style.pointerEvents = 'auto';
    document.body.style.overflow = '';
    if (elements.mediaContainer) elements.mediaContainer.innerHTML = '';
    setActivePostId(null);
}

window.triggerModal = function (element) {
    const d = element.dataset;

    console.log("OPEN POST:", d.id, d.type);

    registerView(d.id, d.type); // 🔥 OVO FALI

    openPostModal(
        d.url,
        d.type,
        d.naslov,
        d.id,
        d.autor,
        d.autorPic,
        d.profileUrl,
        d.datum,
        d.isOwner === 'true',
        null,
        d.musicId,
        d.musicName,
        d.removeAudio === 'true'
    );
};

window.closePostModal = closePostModal;