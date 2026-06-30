let activePostId = null;
let currentMediaType = 'image';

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

// --- KONFETE ---
function explodeFromElement(element, colors) {
    const rect = element.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    confetti({
        particleCount: 80,
        spread: 70,
        origin: { x, y },
        colors: colors,
        gravity: 1.2,
        scalar: 0.7,
        ticks: 200
    });
}

// --- LIKE ---
function handleLike(id, type) {
    const cardIcon = document.getElementById(`like-icon-${id}`);
    const cardCount = document.getElementById(`like-count-${id}`);
    const modalIcon = document.getElementById('modal-like-icon');
    const modalCount = document.getElementById('modal-like-count');

    const isCurrentlyLiked = cardIcon ? cardIcon.innerText === 'favorite' : modalIcon.innerText === 'favorite';
    const newLikedState = !isCurrentlyLiked;

    const updateUI = (state, count) => {
        [cardIcon, modalIcon].forEach(icon => {
            if (icon) {
                icon.innerText = state ? 'favorite' : 'favorite_border';
                icon.className = 'material-icons ' + (state ? 'text-red-500' : 'text-white/30');
            }
        });
        if (cardCount) cardCount.innerText = count;
        if (activePostId == id && modalCount) modalCount.innerText = count;
    };

    let currentCount = parseInt(cardCount ? cardCount.innerText : (modalCount ? modalCount.innerText : "0"));
    let tempCount = newLikedState ? currentCount + 1 : Math.max(0, currentCount - 1);

    updateUI(newLikedState, tempCount);

    if (newLikedState) {
        const targetIcon = (activePostId == id && modalIcon) ? modalIcon : cardIcon;
        if (targetIcon) explodeFromElement(targetIcon, ['#ef4444', '#ffffff']);
    }

    fetch(`/like/${type}/${id}/`)
        .then(res => res.json())
        .then(data => {
            if (cardCount) cardCount.innerText = data.likes_count;
            if (activePostId == id && modalCount) modalCount.innerText = data.likes_count;
        })
        .catch(err => {
            updateUI(isCurrentlyLiked, currentCount);
            console.error("Greška pri lajkovanju:", err);
        });
}

// --- SAVE ---
function handleSave(id, type) {
    const cardIcon = document.getElementById(`save-icon-${id}`);
    const modalIcon = document.getElementById('modal-save-icon');

    const isCurrentlySaved = cardIcon ? cardIcon.innerText === 'bookmark' : modalIcon.innerText === 'bookmark';
    const newSavedState = !isCurrentlySaved;

    const updateSaveUI = (state) => {
        [cardIcon, modalIcon].forEach(icon => {
            if (icon) {
                icon.innerText = state ? 'bookmark' : 'bookmark_border';
                icon.className = 'material-icons ' + (state ? 'text-yellow-500' : 'text-white/30');
            }
        });
    };

    updateSaveUI(newSavedState);
    if (newSavedState) {
        const targetIcon = (activePostId == id && modalIcon) ? modalIcon : cardIcon;
        if (targetIcon) explodeFromElement(targetIcon, ['#eab308', '#ffffff']);
    }

    fetch(`/save/${type}/${id}/`)
        .then(res => res.json())
        .catch(err => {
            updateSaveUI(isCurrentlySaved);
        });
}

// --- MODAL OPEN ---
function openPostModal(url, type, desc, dbId, authorName, authorPic, profileUrl, date, isOwner) {
    activePostId = dbId;
    currentMediaType = type;

    // Autor info
    const profileLink = document.getElementById('modal-profile-link');
    if (profileLink) profileLink.href = profileUrl;

    const authorNameEl = document.getElementById('modal-author-name');
    if (authorNameEl) authorNameEl.innerText = authorName;

    const authorPicEl = document.getElementById('modal-author-pic');
    if (authorPicEl) authorPicEl.src = authorPic;

    // Pretpostavimo da ti backend ili API vraća datum objave
    const rawDate = "2026-01-07T16:04:00Z"; // primer timestamp

    // Helper funkcija za formatiranje samo datuma
    function formatDateOnly(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString("sr-RS", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        });
    }

    // Postavi u modal
    const postDateEl = document.getElementById("modal-post-date");
    if (postDateEl) {
        postDateEl.innerText = formatDateOnly(rawDate);
    }


    const descEl = document.getElementById('post-description-text');
    if (descEl) descEl.innerText = desc.toUpperCase();

    // Like/Save sinhronizacija
    const cardLike = document.getElementById(`like-icon-${dbId}`);
    const cardSave = document.getElementById(`save-icon-${dbId}`);
    const cardCount = document.getElementById(`like-count-${dbId}`)?.innerText || '0';

    const modalLikeIcon = document.getElementById('modal-like-icon');
    if (modalLikeIcon) modalLikeIcon.innerText = cardLike?.innerText === 'favorite' ? 'favorite' : 'favorite_border';

    const modalSaveIcon = document.getElementById('modal-save-icon');
    if (modalSaveIcon) modalSaveIcon.innerText = cardSave?.innerText === 'bookmark' ? 'bookmark' : 'bookmark_border';

    const modalLikeCount = document.getElementById('modal-like-count');
    if (modalLikeCount) modalLikeCount.innerText = cardCount;

    const deleteBtn = document.getElementById('modal-delete-btn');
    if (deleteBtn) deleteBtn.style.display = isOwner ? 'flex' : 'none';

    // Media deo
    const media = document.getElementById('post-media-content');
    if (media) {
        if (type === 'video') {
            media.innerHTML = `<video src="${url}" autoplay loop playsinline style="width:100%; height:100%; object-fit:contain;"></video>`;
            const playBtn = document.getElementById('modal-play-btn');
            if (playBtn) playBtn.style.display = 'flex';
            const muteBtn = document.getElementById('modal-mute-btn');
            if (muteBtn) muteBtn.style.display = 'flex';
            const zoomBtn = document.getElementById('modal-zoom-btn');
            if (zoomBtn) zoomBtn.style.display = 'none';
        } else {
            media.innerHTML = `<img src="${url}" style="width:100%; height:100%; object-fit:contain;">`;
            const playBtn = document.getElementById('modal-play-btn');
            if (playBtn) playBtn.style.display = 'none';
            const muteBtn = document.getElementById('modal-mute-btn');
            if (muteBtn) muteBtn.style.display = 'none';
            const zoomBtn = document.getElementById('modal-zoom-btn');
            if (zoomBtn) zoomBtn.style.display = 'flex';
        }
    }

    // Komentari
    if (typeof loadComments === 'function') {
        loadComments(type, dbId);
    }

    // DaisyUI modal open (checkbox hack)
    const modalToggle = document.getElementById('post-modal');
    if (modalToggle) modalToggle.checked = true;
}

// --- MODAL CLOSE ---
function closePostModal() {
    const modalToggle = document.getElementById('post-modal');
    if (modalToggle) modalToggle.checked = false;

    const media = document.getElementById('post-media-content');
    if (media) media.innerHTML = '';

    activePostId = null;
}


// --- KOMENTARI ---
function loadComments(type, id) {
    const container = document.getElementById('comments-container-inner');
    fetch(`/comments/get/${type}/${id}/`).then(res => res.json()).then(data => {
        if (!data.comments || data.comments.length === 0) {
            container.innerHTML = `
                <div id="empty-comments-state" class="flex flex-col items-center justify-center py-12 opacity-10 select-none">
                    <span class="material-icons text-3xl mb-3">chat_bubble_outline</span>
                    <span class="text-[8px] font-black uppercase tracking-[3px]">Nema komentara</span>
                </div>`;
        } else {
            container.innerHTML = data.comments.map(k => `
                <div id="comment-box-${k.id}" class="comment-item-wrapper group flex justify-between items-start">
                    <a href="/profile/${k.user}/">
                        <img src="${k.user_pic}" class="w-8 h-8 rounded-full">
                    </a>
                    <div class="flex flex-col min-w-0">
                        <a href="/profile/${k.user}/" class="text-xs font-bold uppercase">${k.user}</a>
                        <p class="text-xs text-white/60 font-bold uppercase italic">${k.tekst}</p>
                    </div>
                    ${k.is_owner ? `
                        <span class="material-icons text-red-500 opacity-0 group-hover:opacity-100 cursor-pointer"
                              onclick="instantDeleteComment('${k.id}')">delete</span>
                    ` : ''}
                </div>`).join('');
        }
    });
}

function handleLikeFromModal() { if (activePostId) handleLike(activePostId, currentMediaType); }
function handleSaveFromModal() { if (activePostId) handleSave(activePostId, currentMediaType); }

// --- EMOJI PICKER ---
function toggleEmojiBox(event) {
    if (event) event.stopPropagation();
    const picker = document.getElementById('emoji-picker-wrapper');
    const isHidden = picker.style.display === 'none';
    picker.style.display = isHidden ? 'block' : 'none';
}


// --- EMOJI PICKER ---
function appendEmoji(emoji) {
    const input = document.getElementById('main-comment-input');
    if (input) {
        const start = input.selectionStart;
        const text = input.value;
        const needsSpace = start > 0 && text.charAt(start - 1) !== ' ';
        const contentToInsert = needsSpace ? ' ' + emoji : emoji;

        input.value = text.slice(0, start) + contentToInsert + text.slice(start);
        const newPos = start + contentToInsert.length;
        input.setSelectionRange(newPos, newPos);
        input.focus();
    }
}


// --- SLANJE KOMENTARA ---
function submitComment() {
    const input = document.getElementById('main-comment-input');
    const text = input.value.trim();
    if (!text || !activePostId) return;

    const container = document.getElementById('comments-container-inner');
    const emptyState = document.getElementById('empty-comments-state');

    // Ulogovani korisnik (iz hidden spanova u HTML-u)
    const myName = document.getElementById('current-user-name').dataset.username;
    const myPic = document.getElementById('current-user-pic').dataset.avatar;

    console.log("Ime ulogovanog:", myName);
    console.log("Avatar URL:", myPic);




    const tempId = 'temp-' + Date.now();

    const newCommentHTML = `
        <div id="comment-box-${tempId}" class="comment-item-wrapper flex justify-between items-start w-full transition-all duration-300">
            <div class="group flex items-start gap-2 sm:gap-3 min-w-0 cursor-pointer">
                <div class="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden ring-1 ring-white/10 group-hover:ring-primary transition-all duration-300 shrink-0">
                    <img src="${myPic}" class="w-full h-full object-cover">
                </div>
                <div class="flex flex-col min-w-0 pt-0.5">
                    <span class="text-[10px] sm:text-[11px] font-black text-white uppercase tracking-wider leading-tight group-hover:text-primary transition-colors truncate">
                        ${myName}
                    </span>
                    <p class="text-[9px] sm:text-[10px] text-white/60 font-bold uppercase tracking-wide leading-tight mt-0.5 break-words italic">
                        ${text}
                    </p>
                </div>
            </div>
            <button onclick="instantDeleteComment('${tempId}')" class="w-8 h-8 flex items-center justify-center text-white/40 hover:text-red-500 transition-all duration-300 shrink-0 ml-2">
                <span class="material-icons text-sm">delete</span>
            </button>
        </div>
    `;

    if (emptyState) emptyState.style.display = 'none';
    container.insertAdjacentHTML('afterbegin', newCommentHTML);
    input.value = '';

    document.getElementById('emoji-picker-wrapper').style.display = 'none';

    fetch(`/comments/add/${currentMediaType}/${activePostId}/`, {
        method: 'POST',
        headers: {
            'X-CSRFToken': getCookie('csrftoken'),
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `tekst=${encodeURIComponent(text)}`
    }).catch(err => console.error("Greška:", err));
}


// --- INSTANT DELETE KOMENTARA ---
function instantDeleteComment(commentId) {
    const commentEl = document.getElementById(`comment-box-${commentId}`);
    if (commentEl) {
        commentEl.remove();

        const container = document.getElementById('comments-container-inner');
        if (container && container.querySelectorAll('.comment-item-wrapper').length === 0) {
            const emptyState = document.getElementById('empty-comments-state');
            if (emptyState) emptyState.style.display = 'flex';
        }

        if (!commentId.toString().startsWith('temp')) {
            fetch(`/comments/delete/${commentId}/`, {
                method: 'POST',
                headers: { 'X-CSRFToken': getCookie('csrftoken') }
            });
        }
    }
}

// --- ENTER LISTENER ---
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('main-comment-input');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitComment();
            }
        });
    }
});
