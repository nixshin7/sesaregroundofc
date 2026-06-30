import { activePostId, currentMediaType, setActivePostId, setCurrentMediaType } from './utils.js';
import { showDeleteConfirmation } from './delete_logic.js';

// UKLONJEN IMPORT SAMOG SEBE (toggleZoom i closeZoom su niže u ovom kodu)

export function openPostModal(url, type, desc, dbId, authorName, authorPic, profileUrl, date, isOwner) {
    setActivePostId(dbId);
    setCurrentMediaType(type);

    // 1. OSNOVNI PODACI
    document.getElementById('modal-profile-link').href = profileUrl;
    document.getElementById('modal-profile-link-name').href = profileUrl;

    document.getElementById('modal-author-name').innerText = authorName;
    document.getElementById('modal-author-pic').src = authorPic;

    const modalDateElement = document.getElementById("modal-post-date");
    if (modalDateElement) {
        modalDateElement.innerText = date ? date : "";
    }

    const titleElement = document.getElementById('modal-post-title');
    const titleWrapper = document.getElementById('modal-post-title-wrapper');

    if (titleElement && titleWrapper) {
        if (desc && desc !== 'None' && desc !== '') {
            let cleanDesc = desc.trim();
            const maxChars = 71;

            if (cleanDesc.length > maxChars) {
                cleanDesc = cleanDesc.substring(0, maxChars) + "...";
            }

            titleElement.innerText = cleanDesc.toUpperCase();
            titleWrapper.classList.remove('hidden');
        } else {
            titleWrapper.classList.add('hidden');
        }
    }

    // Sinhronizacija lajkova
    const cardLike = document.getElementById(`like-icon-${dbId}`);
    const cardSave = document.getElementById(`save-icon-${dbId}`);
    const cardCount = document.getElementById(`like-count-${dbId}`)?.innerText || '0';
    document.getElementById('modal-like-icon').innerText = cardLike?.innerText === 'favorite' ? 'favorite' : 'favorite_border';
    document.getElementById('modal-save-icon').innerText = cardSave?.innerText === 'bookmark' ? 'bookmark' : 'bookmark_border';
    document.getElementById('modal-like-count').innerText = cardCount;

    // 2. PRIPREMA MEDIA KONTEJNERA
    const mediaContainer = document.getElementById('post-media-content');
    if (!mediaContainer) return;
    mediaContainer.innerHTML = '';

    // 3. GENERISANJE HTML-A
    const deleteBtnHTML = isOwner ? `
        <button id="modal-delete-btn-media" title="Obriši objavu" class="w-10 h-10 rounded-full bg-red-500/20 backdrop-blur-md border border-red-500/30 flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white hover:scale-110 transition-all active:scale-90 shadow-lg">
            <span class="material-icons text-xl">delete</span>
        </button>` : '';

    let mediaHTML = '';
    let controlsHTML = '';

    if (type === 'video') {
        mediaHTML = `<video id="modal-main-video" src="${url}" autoplay loop playsinline class="w-full h-full object-contain cursor-pointer"></video>`;

        controlsHTML = `
        <div class="video-slider-container group/slider">
            <input type="range" id="modal-video-slider" class="video-slider" min="0" max="100" value="0">
        </div>

        <div id="modal-controls-container" class="absolute bottom-10 left-6 flex gap-3 z-10 opacity-40 group-hover:opacity-100 transition-all duration-300">
            <button id="modal-play-btn" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
                <span class="material-icons text-xl">pause</span>
            </button>
            <button id="modal-mute-btn" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
                <span class="material-icons text-xl">volume_up</span>
            </button>
            <button id="modal-zoom-btn" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
                <span class="material-icons text-xl">fullscreen</span>
            </button>
            ${deleteBtnHTML}
        </div>`;
    }
    else {
        mediaHTML = `<img id="modal-main-img" src="${url}" class="w-full h-full object-contain cursor-pointer">`;
        controlsHTML = `
        <div id="modal-controls-container" class="absolute bottom-6 left-6 flex gap-3 z-10 opacity-40 group-hover:opacity-100 transition-all duration-300">
            <button id="modal-zoom-btn" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
                <span class="material-icons text-xl">fullscreen</span>
            </button>
            ${deleteBtnHTML}
        </div>`;
    }

    mediaContainer.innerHTML = mediaHTML + controlsHTML + `
        <label for="post-modal" onclick="closePostModal()" class="absolute top-4 right-4 md:hidden text-white/50 hover:text-white cursor-pointer z-20">
            <span class="material-icons">close</span>
        </label>`;

    // 4. EVENT LISTENERS
    setTimeout(() => {
        const mainMedia = document.getElementById(type === 'video' ? 'modal-main-video' : 'modal-main-img');

        const zBtn = document.getElementById('modal-zoom-btn');
        if (zBtn) zBtn.onclick = (e) => { e.stopPropagation(); toggleZoom(url, type); };
        if (mainMedia) mainMedia.onclick = () => toggleZoom(url, type);

        if (type === 'video') {
            const v = document.getElementById('modal-main-video');
            const pBtn = document.getElementById('modal-play-btn');
            const mBtn = document.getElementById('modal-mute-btn');
            const slider = document.getElementById('modal-video-slider');

            if (pBtn) pBtn.onclick = (e) => {
                e.stopPropagation();
                if (v.paused) { v.play(); pBtn.innerHTML = '<span class="material-icons">pause</span>'; }
                else { v.pause(); pBtn.innerHTML = '<span class="material-icons">play_arrow</span>'; }
            };

            if (mBtn) mBtn.onclick = (e) => {
                e.stopPropagation();
                v.muted = !v.muted;
                mBtn.innerHTML = v.muted ? '<span class="material-icons">volume_off</span>' : '<span class="material-icons">volume_up</span>';
            };

            if (slider) {
                v.ontimeupdate = () => { slider.value = (v.currentTime / v.duration) * 100; };
                slider.oninput = () => { v.currentTime = (slider.value / 100) * v.duration; };
                slider.onclick = (e) => e.stopPropagation();
            }
        }

        const dBtn = document.getElementById('modal-delete-btn-media');
        if (dBtn) dBtn.onclick = (e) => { e.stopPropagation(); showDeleteConfirmation(dbId); };
    }, 50);

    if (typeof loadComments === 'function') loadComments(type, dbId);
    document.getElementById('post-modal').checked = true;
}

export function toggleZoom(url, type) {
    const overlay = document.getElementById('zoom-overlay');
    const container = document.getElementById('zoom-content-container');

    if (overlay && container) {
        let contentHTML = '';
        if (type === 'video') {
            contentHTML = `
                <div class="w-full h-full relative group p-0 m-0">
                    <video id="zoom-video" src="${url}" autoplay loop playsinline class="w-full h-full object-contain"></video>
                    <div class="video-slider-container" style="bottom: 25px; left: 30px; right: 30px;">
                        <input type="range" id="zoom-video-slider" class="video-slider" min="0" max="100" value="0">
                    </div>
                </div>`;
        }
        else {
            contentHTML = `<img src="${url}" class="w-full h-full object-contain">`;
        }

        container.innerHTML = contentHTML;
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        document.body.style.overflow = 'hidden';

        if (overlay.requestFullscreen) overlay.requestFullscreen();
        else if (overlay.webkitRequestFullscreen) overlay.webkitRequestFullscreen();

        if (type === 'video') {
            setTimeout(() => {
                const zv = document.getElementById('zoom-video');
                const zs = document.getElementById('zoom-video-slider');
                if (zv && zs) {
                    zv.ontimeupdate = () => { zs.value = (zv.currentTime / zv.duration) * 100; };
                    zs.oninput = () => { zv.currentTime = (zs.value / 100) * zv.duration; };
                    zs.onclick = (e) => e.stopPropagation();
                }
            }, 100);
        }
    }
}

export function closeZoom() {
    const overlay = document.getElementById('zoom-overlay');
    if (overlay) {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
            document.exitFullscreen ? document.exitFullscreen().catch(() => { }) : document.webkitExitFullscreen();
        }
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        document.getElementById('zoom-content-container').innerHTML = '';
        document.body.style.overflow = '';
    }
}

export function closePostModal() {
    const v = document.getElementById('modal-main-video');
    if (v) { v.pause(); v.src = ""; v.load(); }

    closeZoom();

    const modalToggle = document.getElementById('post-modal');
    if (modalToggle) modalToggle.checked = false;

    const mediaContainer = document.getElementById('post-media-content');
    if (mediaContainer) mediaContainer.innerHTML = '';

    setActivePostId(null);
}