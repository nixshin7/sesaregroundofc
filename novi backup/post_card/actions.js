import { activePostId, currentMediaType } from './utils.js';
import { explodeFromElement } from './effects.js';

// ==========================================================
// 3. LIKE & SAVE (FIXED - NO RESET TO 0 & CORRECT ANIMATION)
// ==========================================================

export function handleLike(id, type, clickedElement = null) {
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

export function handleSave(id, type, clickedElement = null) {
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
        const target = clickedElement || (activePostId == id && modalIcon ? modalIcon : cardIcon);
        if (target) explodeFromElement(target, ['#eab308', '#ffffff']);
    }

    fetch(`/save/${type}/${id}/`)
        .then(res => res.json())
        .catch(err => {
            updateSaveUI(isCurrentlySaved);
        });
}

export function handleLikeFromModal(el) {
    if (typeof activePostId !== 'undefined' && activePostId) {
        handleLike(activePostId, currentMediaType, el);
    }
}

export function handleSaveFromModal(el) {
    if (typeof activePostId !== 'undefined' && activePostId) {
        handleSave(activePostId, currentMediaType, el);
    }
}