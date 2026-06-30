// ==========================================================
// 4. MODAL (OPEN/CLOSE) - FINALNA VERZIJA
// ==========================================================

function openPostModal(url, type, desc, dbId, authorName, authorPic, profileUrl, date, isOwner) {
    activePostId = dbId;
    currentMediaType = type;

    // 1. OSNOVNI PODACI
    document.getElementById('modal-profile-link').href = profileUrl;
    document.getElementById('modal-profile-link-name').href = profileUrl;
    document.getElementById('modal-author-name').innerText = authorName;
    document.getElementById('modal-author-pic').src = authorPic;

    const d = new Date(date);
    document.getElementById("modal-post-date").innerText = d.toLocaleDateString("sr-RS", { year: "numeric", month: "2-digit", day: "2-digit" });
    document.getElementById('post-description-text').innerText = desc.toUpperCase();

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
        mediaHTML = `<video id="modal-main-video" src="${url}" autoplay loop playsinline style="width:100%; height:100%; object-fit:contain; cursor:pointer;"></video>`;
        controlsHTML = `
            <div id="modal-controls-container" class="absolute bottom-6 left-6 flex gap-3 z-10 opacity-40 group-hover:opacity-100 transition-all duration-300">
                <button id="modal-play-btn" title="Pauziraj" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black hover:scale-110 transition-all active:scale-90">
                    <span class="material-icons text-xl">pause</span>
                </button>
                <button id="modal-mute-btn" title="Isključi zvuk" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black hover:scale-110 transition-all active:scale-90">
                    <span class="material-icons text-xl">volume_up</span>
                </button>
                <button id="modal-zoom-btn" title="Uveličaj" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black hover:scale-110 transition-all active:scale-90">
                    <span class="material-icons text-xl">fullscreen</span>
                </button>
                ${deleteBtnHTML}
            </div>`;
    } else {
        mediaHTML = `<img id="modal-main-img" src="${url}" style="width:100%; height:100%; object-fit:contain; cursor:pointer;">`;
        controlsHTML = `
            <div id="modal-controls-container" class="absolute bottom-6 left-6 flex gap-3 z-10 opacity-40 group-hover:opacity-100 transition-all duration-300">
                <button id="modal-zoom-btn" title="Uveličaj" class="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black hover:scale-110 transition-all active:scale-90">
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
        const zBtn = document.getElementById('modal-zoom-btn');
        if (zBtn) zBtn.onclick = (e) => { e.stopPropagation(); toggleZoom(url, type); };

        const mainMedia = document.getElementById(type === 'video' ? 'modal-main-video' : 'modal-main-img');
        if (mainMedia) mainMedia.onclick = () => toggleZoom(url, type);

        if (type === 'video') {
            const v = document.getElementById('modal-main-video');
            const pBtn = document.getElementById('modal-play-btn');
            const mBtn = document.getElementById('modal-mute-btn');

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
        }

        const dBtn = document.getElementById('modal-delete-btn-media');
        if (dBtn) dBtn.onclick = (e) => {
            e.stopPropagation();
            showDeleteConfirmation(dbId);
        };
    }, 50);

    loadComments(type, dbId);
    document.getElementById('post-modal').checked = true;
}