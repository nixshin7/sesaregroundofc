import { activePostId, currentMediaType, getCookie } from './utils.js';
import { explodeFromElement } from './effects.js';

// ==========================================================
// LIKE
// ==========================================================

export function handleLike(id, type, clickedElement = null) {
    const cardIcon = document.getElementById(`like-icon-${id}`);
    const cardCount = document.getElementById(`like-count-${id}`);
    const modalIcon = document.getElementById('modal-like-icon');
    const modalCount = document.getElementById('modal-like-count');

    const isModal = (activePostId == id && modalIcon);
    const currentIcon = isModal ? modalIcon : cardIcon;

    const isCurrentlyLiked = currentIcon?.innerText.trim() === 'favorite';
    const newState = !isCurrentlyLiked;

    const updateUI = (state, count) => {
        [cardIcon, modalIcon].forEach(icon => {
            if (!icon) return;

            icon.innerText = state ? 'favorite' : 'favorite_border';
            icon.classList.toggle('text-red-500', state);
            icon.classList.toggle('text-white/30', !state);
        });

        if (cardCount) cardCount.innerText = count;

        if (isModal && modalCount) {
            modalCount.innerText = count;
        }
    };

    const currentVal = parseInt(cardCount?.innerText || "0") || 0;
    updateUI(newState, newState ? currentVal + 1 : Math.max(0, currentVal - 1));

    if (newState) {
        const target = clickedElement || currentIcon;
        if (target) explodeFromElement(target, ['#ef4444', '#ffffff']);
    }

    fetch(`/like/${type}/${id}/`)
        .then(res => res.json())
        .then(data => {
            if (typeof data.likes_count !== "undefined") {
                updateUI(data.liked, data.likes_count);
            }
        })
        .catch(err => {
            console.error("LIKE ERROR:", err);
            updateUI(isCurrentlyLiked, currentVal);
        });
}

// ==========================================================
// SAVE
// ==========================================================

export function handleSave(id, type, clickedElement = null) {
    const cardIcon = document.getElementById(`save-icon-${id}`);
    const modalIcon = document.getElementById('modal-save-icon');

    const isModal = (activePostId == id && modalIcon);
    const currentIcon = isModal ? modalIcon : cardIcon;

    const isCurrentlySaved = currentIcon?.innerText.trim() === 'bookmark';
    const newState = !isCurrentlySaved;

    const updateUI = (state) => {
        [cardIcon, modalIcon].forEach(icon => {
            if (!icon) return;

            icon.innerText = state ? 'bookmark' : 'bookmark_border';
            icon.classList.toggle('text-yellow-500', state);
            icon.classList.toggle('text-white/30', !state);
        });
    };

    updateUI(newState);

    if (newState) {
        const target = clickedElement || currentIcon;
        if (target) explodeFromElement(target, ['#eab308', '#ffffff']);
    }

    fetch(`/save/${type}/${id}/`)
        .then(res => res.json())
        .catch(err => {
            console.error("SAVE ERROR:", err);
            updateUI(isCurrentlySaved);
        });
}

// ==========================================================
// VIEW SYSTEM (🔥 CLEAN + RELIABLE)
// ==========================================================

export function registerView(id, type) {
    if (!id || !type) return;

    console.log("🔥 VIEW TRIGGER:", id, type);

    fetch(`/view/${type}/${id}/`, {
        method: "POST",
        headers: {
            "X-CSRFToken": getCookie('csrftoken'),
            "Content-Type": "application/json"
        }
    })
    .then(async res => {
        console.log("VIEW STATUS:", res.status);

        const data = await res.json();
        console.log("VIEW RESPONSE:", data);

        // backend vraća: views_count
        if (data.success && typeof data.views_count !== "undefined") {
            const counter = document.getElementById(`view-count-${id}`);
            if (counter) {
                counter.innerText = data.views_count;
            }
        }
    })
    .catch(err => console.error("VIEW ERROR:", err));
}

// ==========================================================
// MODAL HELPERS
// ==========================================================

export function handleLikeFromModal(el) {
    if (activePostId) {
        handleLike(activePostId, currentMediaType, el);
    }
}

export function handleSaveFromModal(el) {
    if (activePostId) {
        handleSave(activePostId, currentMediaType, el);
    }
}