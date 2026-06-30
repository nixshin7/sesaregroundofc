// ==========================================================
// 0. GLOBALNE PROMENLJIVE
// ==========================================================
let activePostId = null;
let currentMediaType = 'image';


// ==========================================================
// 1. POMOĆNE FUNKCIJE
// ==========================================================
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}


function explodeFromElement(element, type) {
    if (!element) return;

    const iconSpan = element.querySelector('.material-icons');
    if (!iconSpan) return;

    // Pošto koristimo onmousedown, proveravamo da li je ikonica prazna PRE promene
    const isActivating = iconSpan.innerText.includes('_border');

    // Ako NIJE aktivacija (već je puna), ne radimo ništa
    if (!isActivating) return;

    const rect = element.getBoundingClientRect();

    // Strogo razgraničene boje
    let finalColors = (type === 'heart')
        ? ['#FF0000', '#000000'] // Crveno-Crna za srce
        : ['#FFD700', '#000000']; // Žuto-Crna za save

    confetti({
        particleCount: 30,
        spread: 70,
        origin: {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight
        },
        colors: finalColors,
        gravity: 1.2,
        scalar: 0.9,
        ticks: 120,
        zIndex: 200000,
        shapes: ['square']
    });
}


// ==========================================================
// 3. LIKE & SAVE (FIXED - NO RESET TO 0 & CORRECT ANIMATION)
// ==========================================================

// Dodali smo 'clickedElement' kao parametar
function handleLike(id, type, clickedElement = null) {
    const cardIcon = document.getElementById(`like-icon-${id}`);
    const cardCount = document.getElementById(`like-count-${id}`);
    const modalIcon = document.getElementById('modal-like-icon');
    const modalCount = document.getElementById('modal-like-count');

    const currentIcon = (typeof activePostId !== 'undefined' && activePostId == id && modalIcon) ? modalIcon : cardIcon;
    const isCurrentlyLiked = currentIcon ? currentIcon.innerText.trim() === 'favorite' : false;
    const newState = !isCurrentlyLiked;

    const updateUI = (state, count) => {
        [cardIcon, modalIcon].forEach(icon => {
            if (icon) {
                icon.innerText = state ? 'favorite' : 'favorite_border';
                if (state) {
                    icon.classList.add('text-red-500');
                    icon.classList.remove('text-white/30');
                } else {
                    icon.classList.remove('text-red-500');
                    icon.classList.add('text-white/30');
                }
            }
        });
        if (cardCount) cardCount.innerText = count;
        if (typeof activePostId !== 'undefined' && activePostId == id && modalCount) {
            modalCount.innerText = count;
        }
    };

    let currentVal = parseInt(cardCount ? cardCount.innerText : "0") || 0;
    let tempCount = newState ? currentVal + 1 : Math.max(0, currentVal - 1);

    updateUI(newState, tempCount);

    if (newState) {
        // PRIORITET: Ako smo poslali kliknuti element, koristi njega.
        // Ako nismo (npr. poziv odnekud drugde), koristi modal ili karticu.
        const target = clickedElement || (activePostId == id && modalIcon ? modalIcon : cardIcon);
        if (target) explodeFromElement(target, ['#ef4444', '#ffffff']);
    }

    fetch(`/like/${type}/${id}/`)
        .then(res => {
            if (!res.ok) throw new Error('Problem sa mrežom');
            return res.json();
        })
        .then(data => {
            if (data && typeof data.likes_count !== 'undefined') {
                updateUI(data.liked, data.likes_count);
            }
        })
        .catch(err => {
            console.error("Greška:", err);
            updateUI(isCurrentlyLiked, currentVal);
        });
}

function handleSave(id, type, clickedElement = null) {
    const cardIcon = document.getElementById(`save-icon-${id}`);
    const modalIcon = document.getElementById('modal-save-icon');

    const currentIcon = (typeof activePostId !== 'undefined' && activePostId == id && modalIcon) ? modalIcon : cardIcon;
    const isCurrentlySaved = currentIcon ? currentIcon.innerText.trim() === 'bookmark' : false;
    const newState = !isCurrentlySaved;

    const updateSaveUI = (state) => {
        [cardIcon, modalIcon].forEach(icon => {
            if (icon) {
                icon.innerText = state ? 'bookmark' : 'bookmark_border';
                if (state) {
                    icon.classList.add('text-yellow-500');
                    icon.classList.remove('text-white/30');
                } else {
                    icon.classList.remove('text-yellow-500');
                    icon.classList.add('text-white/30');
                }
            }
        });
    };

    updateSaveUI(newState);

    if (newState) {
        // PRIORITET: Kliknuti element za animaciju
        const target = clickedElement || (activePostId == id && modalIcon ? modalIcon : cardIcon);
        if (target) explodeFromElement(target, ['#eab308', '#ffffff']);
    }

    fetch(`/save/${type}/${id}/`)
        .then(res => res.json())
        .catch(err => {
            updateSaveUI(isCurrentlySaved);
        });
}

// Pomoćne funkcije za modal - sada primaju 'el' (to je 'this' iz HTML-a)
function handleLikeFromModal(el) {
    if (typeof activePostId !== 'undefined' && activePostId) {
        handleLike(activePostId, currentMediaType, el);
    }
}

function handleSaveFromModal(el) {
    if (typeof activePostId !== 'undefined' && activePostId) {
        handleSave(activePostId, currentMediaType, el);
    }
}



// ==========================================================
// FUNKCIJE ZA ZOOM (ISPRAVLJEN FULLSCREEN)
// ==========================================================

function toggleZoom(url, type) {
    const overlay = document.getElementById('zoom-overlay');
    const container = document.getElementById('zoom-content-container');

    if (overlay && container) {
        // Čistimo kontejner i ubacujemo medij
        // w-screen i h-screen su ključni da medij "udari" u ivice ekrana
        container.innerHTML = type === 'video'
            ? `<video src="${url}" autoplay loop playsinline class="w-screen h-screen object-contain bg-black border-none block m-0 p-0"></video>`
            : `<img src="${url}" class="w-screen h-screen object-contain bg-black border-none block m-0 p-0">`;

        overlay.classList.remove('hidden');
        overlay.classList.add('flex');

        // Ulazimo u Fullscreen
        if (overlay.requestFullscreen) {
            overlay.requestFullscreen();
        } else if (overlay.webkitRequestFullscreen) {
            overlay.webkitRequestFullscreen();
        }
    }
}

function closeZoom() {
    const overlay = document.getElementById('zoom-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');

        const container = document.getElementById('zoom-content-container');
        if (container) container.innerHTML = '';

        if (document.fullscreenElement || document.webkitFullscreenElement) {
            if (document.exitFullscreen) {
                document.exitFullscreen().catch(() => { });
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            }
        }
    }
}

// Funkcija koja detektuje izlazak iz Fullscreen-a (npr. preko tastera ESC)
function handleFullscreenExit() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const overlay = document.getElementById('zoom-overlay');
        if (overlay && !overlay.classList.contains('hidden')) {
            closeZoom();
        }
    }
}

// Listeneri za promenu Fullscreen stanja
document.addEventListener('fullscreenchange', handleFullscreenExit);
document.addEventListener('webkitfullscreenchange', handleFullscreenExit);




// ==========================================================
// FUNKCIJE ZA BRISANJE
// ==========================================================

function showDeleteConfirmation(dbId) {
    const modal = document.getElementById('delete-confirm-modal');
    if (modal) {
        // Forsiramo uklanjanje hidden klase i dodajemo flex
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        // DODATNA SIGURNOST: Pomeramo ga na kraj body-a ako je potrebno (opciono)
        // document.body.appendChild(modal); 

        modal.style.zIndex = "999999"; // Najveći mogući z-index
    }

    const confirmBtn = document.getElementById('confirm-delete-btn');
    if (confirmBtn) {
        confirmBtn.onclick = async () => {
            const success = await handleDeletePost(dbId);
            if (success) {
                closeDeleteModal();
                closePostModal(); // Zatvaramo i glavni modal
                location.reload();
            } else {
                alert("Greška prilikom brisanja.");
                closeDeleteModal();
            }
        };
    }
}

function closeDeleteModal() {
    const modal = document.getElementById('delete-confirm-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function handleDeletePost(dbId) {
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


// ==========================================================
// 4. MODAL (OPEN/CLOSE) - FINALNA VERZIJA
// ==========================================================

function openPostModal(url, type, desc, dbId, authorName, authorPic, profileUrl, date, isOwner) {
    activePostId = dbId;
    currentMediaType = type;

    // 1. OSNOVNI PODACI
    document.getElementById('modal-profile-link').href = profileUrl;
    // DODATA LINIJA ISPOD:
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
            const maxChars = 71; // IDEALAN LIMIT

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

    loadComments(type, dbId);
    document.getElementById('post-modal').checked = true;
}

// ==========================================================
// FUNKCIJE ZA ZOOM (FULLSCREEN + SLIDER)
// ==========================================================

function toggleZoom(url, type) {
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

function closeZoom() {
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

document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) closeZoom(); });
document.addEventListener('webkitfullscreenchange', () => { if (!document.webkitFullscreenElement) closeZoom(); });


// ==========================================================
// FUNKCIJE ZA BRISANJE I ZATVARANJE MODALA
// ==========================================================

function showDeleteConfirmation(dbId) {
    const modal = document.getElementById('delete-confirm-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    const confirmBtn = document.getElementById('confirm-delete-btn');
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

function closeDeleteModal() {
    const modal = document.getElementById('delete-confirm-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function handleDeletePost(dbId) {
    const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]')?.value;
    try {
        const response = await fetch(`/delete-post/${dbId}/`, {
            method: 'POST',
            headers: { 'X-CSRFToken': csrftoken, 'X-Requested-With': 'XMLHttpRequest' }
        });
        const data = await response.json();
        return data.status === 'deleted';
    } catch (error) { return false; }
}

function closePostModal() {
    const v = document.getElementById('modal-main-video');
    if (v) { v.pause(); v.src = ""; v.load(); }

    closeZoom();

    const modalToggle = document.getElementById('post-modal');
    if (modalToggle) modalToggle.checked = false;

    const mediaContainer = document.getElementById('post-media-content');
    if (mediaContainer) mediaContainer.innerHTML = '';

    activePostId = null;
}




// ==========================================================
// 5. COMMENTS
// ==========================================================

function loadComments(type, id) {
    const container = document.getElementById('comments-container-inner');
    if (!container) return;

    // Tražimo renderovan HTML sa servera
    fetch(`/comments/get/${type}/${id}/`)
        .then(res => res.text()) // Uzimamo text (HTML), ne JSON
        .then(html => {
            container.innerHTML = html;
        })
        .catch(err => console.error("Greška:", err));
}

function submitComment() {
    const input = document.getElementById('main-comment-input');
    const picker = document.getElementById('emoji-picker-wrapper');

    if (!input) return;

    // 1. ZATVORI EMOJI PICKER ODMAH
    if (picker) {
        picker.style.display = 'none';
    }

    const text = input.value.trim();
    if (!text || !activePostId) return;

    const parentId = input.dataset.parentId || "";
    const isReply = parentId !== "";

    const container = document.getElementById('comments-container-inner');
    const emptyState = document.getElementById('empty-comments-state');

    const userEl = document.getElementById('current-user-name');
    const picEl = document.getElementById('current-user-pic');
    const myName = userEl ? userEl.dataset.username : 'User';
    const myPic = picEl ? picEl.dataset.avatar : '/media/default_profile_image/default_profile_image.jpg';

    const tempId = 'temp-' + Date.now();

    // 2. INSTANT PRIKAZ (UX) - SADA SAVRŠENO USKLAĐEN
    let newCommentHTML = "";
    if (isReply) {
        newCommentHTML = `
            <div id="comment-box-${tempId}" class="flex items-start gap-2 mt-4 group/reply font-['Sniglet']">
                <img src="${myPic}" class="w-6 h-6 rounded-full object-cover border border-white/10 shrink-0 mt-0.5" />
                <div class="bg-white/[0.02] p-2.5 rounded-xl rounded-tl-none flex-1 border border-white/[0.05]">
                    <div class="flex items-center gap-2 mb-0.5">
                        <span class="text-[10px] font-[400] text-white uppercase tracking-wide">${myName}</span>
                        <span class="text-[7px] text-white/30 font-[400] uppercase">SADA</span>
                    </div>
                    <p class="text-[11px] text-white/70 font-[400] uppercase leading-tight">
                        ${text}
                    </p>
                </div>
            </div>`;
    } else {
        newCommentHTML = `
            <div id="comment-box-${tempId}" class="comment-item-wrapper group/main-comment font-['Sniglet']">
                <div class="flex items-start gap-3">
                    <div class="shrink-0 mt-1">
                        <img src="${myPic}" class="w-8 h-8 rounded-full object-cover border border-white/10" />
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="bg-white/[0.03] p-3 rounded-2xl rounded-tl-none border border-white/[0.05]">
                            <div class="flex items-center gap-2 mb-1">
                                <span class="text-[11px] font-[400] uppercase tracking-wider text-white">${myName}</span>
                                <span class="text-[8px] font-[400] text-white/30 uppercase tracking-widest">SADA</span>
                            </div>
                            <p class="text-[12px] text-white/80 font-[400] uppercase leading-snug break-words">
                                ${text}
                            </p>
                        </div>
                        <div id="replies-${tempId}" class="hidden mt-4 space-y-4 border-l border-white/[0.05] ml-1 pl-4"></div>
                    </div>
                </div>
                <div class="h-[1px] bg-white/[0.03] my-6 mx-4"></div>
            </div>`;
    }

    if (isReply) {
        const repliesContainer = document.getElementById(`replies-${parentId}`);
        if (repliesContainer) {
            repliesContainer.insertAdjacentHTML('beforeend', newCommentHTML);
            repliesContainer.classList.remove('hidden');
        }
    } else {
        if (emptyState) emptyState.style.display = 'none';
        if (container) container.insertAdjacentHTML('afterbegin', newCommentHTML);
    }

    // 3. RESET INPUTA
    input.value = '';
    input.dataset.parentId = '';
    input.placeholder = "OSTAVI KOMENTAR...";

    // 4. SLANJE NA SERVER
    fetch(`/comments/add/${currentMediaType}/${activePostId}/`, {
        method: 'POST',
        headers: {
            'X-CSRFToken': getCookie('csrftoken'),
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `text=${encodeURIComponent(text)}&parent_id=${parentId}`
    })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                // Osvežavamo listu da bi dobili čist HTML sa servera i ispravne ID-eve
                loadComments(currentMediaType, activePostId);
            } else {
                document.getElementById(`comment-box-${tempId}`)?.remove();
                alert("Greška: " + data.error);
            }
        })
        .catch(err => {
            console.error("Greška pri slanju:", err);
            document.getElementById(`comment-box-${tempId}`)?.remove();
        });
}
function instantDeleteComment(commentId) {
    const commentEl = document.getElementById(`comment-box-${commentId}`);
    if (commentEl) {
        commentEl.remove();
        fetch(`/delete-comment/${commentId}/`, {
            method: 'POST',
            headers: { 'X-CSRFToken': getCookie('csrftoken') }
        });
    }
}

function toggleReplies(id) {
    const repliesBox = document.getElementById(`replies-${id}`);
    if (!repliesBox) return;

    const allComments = document.querySelectorAll('.comment-item-wrapper');

    // Ako je već otvoreno, vrati sve komentare
    if (!repliesBox.classList.contains('hidden')) {
        repliesBox.classList.add('hidden');
        allComments.forEach(c => c.classList.remove('comment-hidden'));
        return;
    }

    // Sakrij sve osim izabranog
    allComments.forEach(c => {
        if (c.id !== `comment-box-${id}`) {
            c.classList.add('comment-hidden');
        } else {
            c.classList.remove('comment-hidden');
        }
    });

    // Prikaži odgovore
    repliesBox.classList.remove('hidden');
}


function prepareReply(commentId, username) {
    const input = document.getElementById('main-comment-input');
    if (!input) return;
    input.dataset.parentId = commentId;
    input.value = `@${username} `;
    input.focus();
}

document.addEventListener('DOMContentLoaded', () => {
    const mainInput = document.getElementById('main-comment-input');
    if (mainInput) {
        mainInput.addEventListener('input', function () {
            if (this.value === '') this.dataset.parentId = '';
        });
    }
});


// ==========================================================
// 6. EMOJI PICKER LOGIKA
// ==========================================================
function toggleEmojiBox(event) {
    if (event) event.stopPropagation();

    // Promenjeno nazad na 'emoji-picker-wrapper'
    const picker = document.getElementById('emoji-picker-wrapper');
    if (!picker) return;

    // Proveravamo Tailwind klasu 'hidden' ili inline style
    const isHidden = picker.classList.contains('hidden') || picker.style.display === 'none';

    if (isHidden) {
        picker.classList.remove('hidden');
        picker.style.display = 'block';
    } else {
        picker.classList.add('hidden');
        picker.style.display = 'none';
    }
}

function appendEmoji(emoji) {
    const input = document.getElementById('main-comment-input');
    if (!input) return;

    const start = input.selectionStart;
    const text = input.value;
    const textBefore = text.slice(0, start);
    const lastSymbol = [...textBefore].pop();

    let contentToInsert = emoji;

    // LOGIKA ZA RAZMAK (Tvoj kod)
    if (textBefore.length > 0 && lastSymbol !== ' ') {
        const isLastSymbolEmoji = /\p{Extended_Pictographic}/u.test(lastSymbol);
        if (!isLastSymbolEmoji) {
            contentToInsert = ' ' + emoji;
        }
    }

    input.value = text.slice(0, start) + contentToInsert + text.slice(start);
    const newPos = start + contentToInsert.length;
    input.setSelectionRange(newPos, newPos);
    input.focus();
}

// ==========================================================
// 6. LISTENERS
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('main-comment-input');

    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (typeof submitComment === "function") submitComment();
            }
        });
    }

    // ZATVARANJE PICKERA KLIKOM VAN NJEGA
    document.addEventListener('click', (event) => {
        const picker = document.getElementById('emoji-picker-wrapper');
        // Proveravamo da li je kliknuto na dugme koje otvara picker
        const emojiBtn = event.target.closest('button[onclick*="toggleEmojiBox"]');

        if (picker && picker.style.display === 'block') {
            // Ako klik nije unutar pickera i nije na samo dugme
            if (!picker.contains(event.target) && !emojiBtn) {
                picker.classList.add('hidden');
                picker.style.display = 'none';
            }
        }
    });
});


// ==========================================================
// 6. EVENT LISTENER ZA ESCAPE TASTER
// ==========================================================
document.addEventListener('keydown', function (event) {
    // Proveravamo da li je pritisnut Escape taster
    if (event.key === "Escape" || event.keyCode === 27) {

        // 1. Provera da li je otvoren Zoom/Fullscreen (prioritet)
        const zoomOverlay = document.getElementById('zoom-overlay');
        if (zoomOverlay && !zoomOverlay.classList.contains('hidden')) {
            closeZoom();
            return; // Prekidamo dalje izvršavanje da ne bi zatvorili i glavni modal odjednom
        }

        // 2. Provera da li je otvoren potvrdni modal za brisanje
        const deleteModal = document.getElementById('delete-confirm-modal');
        if (deleteModal && !deleteModal.classList.contains('hidden')) {
            closeDeleteModal();
            return;
        }

        // 3. Provera da li je otvoren glavni modal (checkbox)
        const modalToggle = document.getElementById('post-modal');
        if (modalToggle && modalToggle.checked) {
            closePostModal();
        }
    }
});




// ==========================================================
// 8. LIVE STATS UPDATE (OSVEŽAVANJE BROJEVA + IKONICA)
// ==========================================================
function startLiveStatsUpdate() {
    setInterval(() => {
        // 1. Nalazimo sve ID-eve postova koji su trenutno na ekranu
        const postElements = document.querySelectorAll('[id^="like-count-"]');
        const ids = Array.from(postElements).map(el => el.id.replace('like-count-', ''));

        // Dodaj i aktivni post iz modala ako postoji
        if (activePostId) {
            if (!ids.includes(String(activePostId))) {
                ids.push(activePostId);
            }
        }

        if (ids.length === 0) return;

        const params = new URLSearchParams();
        ids.forEach(id => params.append('ids[]', id));

        // 2. Šaljemo zahtev tvom view-u
        fetch(`/update-stats/?${params.toString()}`)
            .then(res => res.json())
            .then(data => {
                data.results.forEach(stat => {
                    // --- OSVEŽAVANJE NA FEED-u (KARTICE) ---
                    const likeEl = document.getElementById(`like-count-${stat.id}`);
                    if (likeEl) likeEl.innerText = stat.likes_count;

                    const commEl = document.getElementById(`comment-count-${stat.id}`);
                    if (commEl) commEl.innerText = stat.comments_count;

                    const likeIcon = document.getElementById(`like-icon-${stat.id}`);
                    if (likeIcon) {
                        likeIcon.innerText = stat.liked ? 'favorite' : 'favorite_border';
                        likeIcon.style.color = stat.liked ? 'red' : '';
                    }

                    const saveIcon = document.getElementById(`save-icon-${stat.id}`);
                    if (saveIcon) {
                        saveIcon.innerText = stat.saved ? 'bookmark' : 'bookmark_border';
                        saveIcon.style.color = stat.saved ? 'gold' : '';
                    }

                    // --- OSVEŽAVANJE U MODALU (AKO JE OTVOREN) ---
                    if (activePostId == stat.id) {
                        const mLike = document.getElementById('modal-like-count');
                        const mComm = document.getElementById('modal-comment-count');
                        const mLikeIcon = document.getElementById('modal-like-icon');
                        const mSaveIcon = document.getElementById('modal-save-icon');

                        if (mLike) mLike.innerText = stat.likes_count;
                        if (mComm) mComm.innerText = stat.comments_count;
                        if (mLikeIcon) {
                            mLikeIcon.innerText = stat.liked ? 'favorite' : 'favorite_border';
                            mLikeIcon.style.color = stat.liked ? 'red' : '';
                        }
                        if (mSaveIcon) {
                            mSaveIcon.innerText = stat.saved ? 'bookmark' : 'bookmark_border';
                            mSaveIcon.style.color = stat.saved ? 'gold' : '';
                        }
                    }

                    // --- OSVEŽAVANJE NA PROFILU ---
                    const profileLikeCount = document.getElementById(`profile-like-count-${stat.id}`);
                    const profileLikeIcon = document.getElementById(`profile-like-icon-${stat.id}`);
                    const profileSaveIcon = document.getElementById(`profile-save-icon-${stat.id}`);

                    if (profileLikeCount) profileLikeCount.innerText = stat.likes_count;
                    if (profileLikeIcon) {
                        profileLikeIcon.innerText = stat.liked ? 'favorite' : 'favorite_border';
                        profileLikeIcon.style.color = stat.liked ? 'red' : '';
                    }
                    if (profileSaveIcon) {
                        profileSaveIcon.innerText = stat.saved ? 'bookmark' : 'bookmark_border';
                        profileSaveIcon.style.color = stat.saved ? 'gold' : '';
                    }
                });
            })
            .catch(err => console.warn("Greška u pollingu:", err));
    }, 5000); // Polling svakih 5 sekundi
}

// Pokrećemo polling čim se stranica učita
document.addEventListener('DOMContentLoaded', () => {
    startLiveStatsUpdate();
});





// ==========================================================
// 9. AUTOMATSKO OSVEŽAVANJE FEED-A (LIVE SYNC)
// ==========================================================

console.log("Fajl post_card.js je učitan i spreman.");

function syncFeed() {
    const container = document.getElementById('main-feed-container');

    // Ako nismo na početnoj strani, ovaj element ne postoji.
    // Samo izađi iz funkcije, nemoj bacati Error.
    if (!container) {
        return;
    }

    const currentCards = document.querySelectorAll('[id^="post-card-"]');
    const params = new URLSearchParams();

    currentCards.forEach(el => {
        const cleanId = el.id.replace('post-card-', '');
        params.append('existing_ids[]', cleanId);
    });

    const ts = window.latestPostTimestamp || "0";
    params.append('last_timestamp', ts);

    console.log("Šaljem zahtev serveru... Timestamp:", ts);

    fetch(`/check-new-posts/?${params.toString()}`)
        .then(res => {
            if (!res.ok) throw new Error("Server vratio grešku " + res.status);
            return res.json();
        })
        .then(data => {
            console.log("Podaci stigli sa servera:", data);

            // 1. BRISANJE
            if (data.deleted_ids && data.deleted_ids.length > 0) {
                data.deleted_ids.forEach(id => {
                    const el = document.getElementById(`post-card-${id}`);
                    if (el) {
                        el.closest('.post-card-item')?.remove();
                        console.log("Uklonjen post:", id);
                    }
                });
            }

            // 2. DODAVANJE
            if (data.new_posts && data.new_posts.length > 0) {
                console.log("Pronađeno novih objava:", data.new_posts.length);

                // Ažuriramo marker najnovijim vremenom
                window.latestPostTimestamp = data.new_posts[0].timestamp;

                // Ubacujemo objave jednu po jednu na vrh
                data.new_posts.reverse().forEach(post => {
                    if (!document.getElementById(`post-card-${post.id}`)) {
                        container.insertAdjacentHTML('afterbegin', post.html);
                    }
                });

                // 3. OGRANIČAVANJE (uvek samo 6)
                const allPosts = container.querySelectorAll('.post-card-item');
                if (allPosts.length > 6) {
                    for (let i = 6; i < allPosts.length; i++) {
                        allPosts[i].remove();
                    }
                }
            }
        })
        .catch(err => {
            console.error("Problem pri fetch-u:", err);
        });
}

// OVO JE KLJUČNO: Pokrećemo odmah i na svakih 5 sekundi
console.log("Pokrećem interval...");
syncFeed(); // Pokreni jednom odmah
setInterval(syncFeed, 5000); // Zatim na svakih 5s