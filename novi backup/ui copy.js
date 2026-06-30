import { setActivePostId, setCurrentMediaType } from './utils.js';
import { toggleZoom, closeZoom } from './zoom.js';
import { showDeleteConfirmation } from './delete.js';
import { loadComments } from './comments.js';

export { closeZoom };

// ==========================================================
// 4. MODAL (OPEN/CLOSE) - ULTIMATIVNA ZERO-LAG VERZIJA
// ==========================================================

export function openPostModal(url, type, desc, dbId, authorName, authorPic, profileUrl, date, isOwner) {
    setActivePostId(dbId);
    setCurrentMediaType(type);

    // 1. HARDVERSKO BUĐENJE AUDIA
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
        const audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    // --- PRIORITET 1: OTVARANJE PREKO CHECKBOXA ---
    const modalToggle = document.getElementById('post-modal');
    if (modalToggle) {
        modalToggle.checked = true;
        modalToggle.dispatchEvent(new Event('change'));
    }

    // SINHRONIZACIJA INPUTA ZA EMOJI PICKER
    // Čim se otvori modal postojeće objave, usmeravamo emojije na komentare
    const commentInput = document.getElementById('main-comment-input');
    if (commentInput) {
        window.lastActiveInput = commentInput;
    }

    // Popunjavanje podataka o autoru i naslovu
    const profLink = document.getElementById('modal-profile-link');
    const profLinkName = document.getElementById('modal-profile-link-name');
    if (profLink) profLink.href = profileUrl;
    if (profLinkName) profLinkName.href = profileUrl;

    const authorNameEl = document.getElementById('modal-author-name');
    const authorPicEl = document.getElementById('modal-author-pic');
    if (authorNameEl) authorNameEl.innerText = authorName;
    if (authorPicEl) authorPicEl.src = authorPic;

    const modalDateElement = document.getElementById("modal-post-date");
    if (modalDateElement) modalDateElement.innerText = date ? date : "";

    const titleElement = document.getElementById('modal-post-title');
    const titleWrapper = document.getElementById('modal-post-title-wrapper');

    if (titleElement && titleWrapper) {
        let cleanDesc = desc ? String(desc).trim() : "";
        if (cleanDesc === "" || cleanDesc === "None") cleanDesc = "BEZ NASLOVA";
        const maxChars = 120;
        if (cleanDesc.length > maxChars) cleanDesc = cleanDesc.substring(0, maxChars) + "...";
        titleElement.innerText = cleanDesc.toUpperCase();
        titleWrapper.classList.remove('hidden');
        titleWrapper.style.display = 'block';
    }

    // SINHRONIZACIJA LAJKOVA
    const cardLike = document.getElementById(`like-icon-${dbId}`);
    const cardSave = document.getElementById(`save-icon-${dbId}`);
    const cardCount = document.getElementById(`like-count-${dbId}`)?.innerText || '0';
    const mLikeIcon = document.getElementById('modal-like-icon');
    const mSaveIcon = document.getElementById('modal-save-icon');
    const mLikeCount = document.getElementById('modal-like-count');

    if (mLikeIcon) mLikeIcon.innerText = (cardLike?.innerText === 'favorite') ? 'favorite' : 'favorite_border';
    if (mSaveIcon) mSaveIcon.innerText = (cardSave?.innerText === 'bookmark') ? 'bookmark' : 'bookmark_border';
    if (mLikeCount) mLikeCount.innerText = cardCount;

    const mediaContainer = document.getElementById('post-media-content') || document.getElementById('modal-media-wrap');
    if (!mediaContainer) return;
    mediaContainer.innerHTML = '';

    const runMedia = () => {
        const deleteBtnHTML = isOwner ? `
            <button id="modal-delete-btn-media" title="Obriši objavu" class="w-10 h-10 rounded-full bg-red-500/20 backdrop-blur-md border border-red-500/30 flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white hover:scale-110 transition-all active:scale-90 shadow-lg">
                <span class="material-icons text-xl">delete</span>
            </button>` : '';

        let mediaHTML = '';
        let controlsHTML = '';

        if (type === 'video') {
            mediaHTML = `
                <video id="modal-main-video" src="${url}" preload="auto" loop playsinline muted crossorigin="anonymous" disablepictureinpicture class="w-full h-full object-contain cursor-pointer bg-black opacity-0 transition-opacity duration-300" style="backface-visibility: hidden; transform: translate3d(0,0,0);"></video>
                <div id="modal-video-loader" class="absolute inset-0 flex items-center justify-center bg-black z-0">
                    <span class="loading loading-spinner loading-lg text-[#1e40af]"></span>
                </div>`;
            controlsHTML = `
            <div class="video-slider-container group/slider">
                <input type="range" id="modal-video-slider" class="video-slider" min="0" max="100" value="0">
            </div>
            <div id="modal-controls-container" class="absolute bottom-10 left-6 flex gap-3 z-10 opacity-0 transition-opacity duration-300">
                <button id="modal-play-btn" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black hover:scale-110 transition-all">
                    <span class="material-icons text-xl">pause</span>
                </button>
                <button id="modal-mute-btn" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black hover:scale-110 transition-all">
                    <span class="material-icons text-xl">volume_off</span>
                </button>
                <button id="modal-zoom-btn" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black hover:scale-110 transition-all">
                    <span class="material-icons text-xl">fullscreen</span>
                </button>
                ${deleteBtnHTML}
            </div>`;
        } else {
            mediaHTML = `<img id="modal-main-img" src="${url}" class="w-full h-full object-contain cursor-pointer" style="transform: translate3d(0,0,0);">`;
            controlsHTML = `
            <div id="modal-controls-container" class="absolute bottom-6 left-6 flex gap-3 z-10 opacity-40 group-hover:opacity-100 transition-all">
                <button id="modal-zoom-btn" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black hover:scale-110 transition-all">
                    <span class="material-icons text-xl">fullscreen</span>
                </button>
                ${deleteBtnHTML}
            </div>`;
        }

        mediaContainer.innerHTML = mediaHTML + controlsHTML;

        const v = document.getElementById('modal-main-video');
        const controls = document.getElementById('modal-controls-container');
        const loader = document.getElementById('modal-video-loader');

        if (type === 'video' && v) {
            v.oncanplay = () => {
                v.play().then(() => {
                    requestAnimationFrame(() => {
                        v.classList.remove('opacity-0');
                        if (controls) { controls.classList.remove('opacity-0'); controls.classList.add('opacity-40'); }
                        if (loader) loader.style.display = 'none';
                    });
                }).catch(err => console.log("Autoplay prevented", err));
            };

            const pBtn = document.getElementById('modal-play-btn');
            const mBtn = document.getElementById('modal-mute-btn');
            const slider = document.getElementById('modal-video-slider');

            if (pBtn) pBtn.onclick = (e) => {
                e.stopPropagation();
                if (v.paused) { v.play(); pBtn.innerHTML = '<span class="material-icons text-xl">pause</span>'; }
                else { v.pause(); pBtn.innerHTML = '<span class="material-icons text-xl">play_arrow</span>'; }
            };

            if (mBtn) mBtn.onclick = (e) => {
                e.stopPropagation();
                if (v.muted) {
                    v.volume = 0; v.muted = false;
                    let vol = 0;
                    const interval = setInterval(() => { vol += 0.2; v.volume = vol; if (vol >= 1) clearInterval(interval); }, 10);
                    mBtn.innerHTML = '<span class="material-icons text-xl">volume_up</span>';
                } else {
                    v.muted = true;
                    mBtn.innerHTML = '<span class="material-icons text-xl">volume_off</span>';
                }
            };

            if (slider) {
                v.ontimeupdate = () => { if (v.duration) slider.value = (v.currentTime / v.duration) * 100; };
                slider.oninput = () => { if (v.duration) v.currentTime = (slider.value / 100) * v.duration; };
                slider.onclick = (e) => e.stopPropagation();
            }
        }

        const mainMedia = document.getElementById(type === 'video' ? 'modal-main-video' : 'modal-main-img');
        const zBtn = document.getElementById('modal-zoom-btn');
        if (zBtn) zBtn.onclick = (e) => { e.stopPropagation(); toggleZoom(url, type); };
        if (mainMedia) mainMedia.onclick = () => toggleZoom(url, type);

        const dBtn = document.getElementById('modal-delete-btn-media');
        if (dBtn) dBtn.onclick = (e) => { e.stopPropagation(); showDeleteConfirmation(dbId); };

        loadComments(type, dbId);
    };

    if (window.requestIdleCallback) window.requestIdleCallback(runMedia);
    else setTimeout(runMedia, 1);
}

export function closePostModal() {
    closeZoom();
    const v = document.getElementById('modal-main-video');
    if (v) { v.pause(); v.src = ""; v.load(); v.remove(); }
    const modalToggle = document.getElementById('post-modal');
    if (modalToggle) { modalToggle.checked = false; modalToggle.dispatchEvent(new Event('change')); }
    const mediaContainer = document.getElementById('post-media-content') || document.getElementById('modal-media-wrap');
    if (mediaContainer) mediaContainer.innerHTML = '';
    setActivePostId(null);
}

// Globalna dostupnost za HTML onclick (Fix za type="module")
window.openPostModal = openPostModal;
window.closePostModal = closePostModal;
window.closeZoom = closeZoom;