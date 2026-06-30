import * as utils from './utils.js';
import * as ui from './ui.js';
import * as actions from './actions.js';
import * as zoom from './zoom.js';
import * as del from './delete.js';
import * as comments from './comments.js';
import * as emoji from './emoji.js';
import * as effects from './effects.js';
import { initEscapeListener } from './escape_button.js';
import { startLiveStatsUpdate } from './stats.js';
import { initFeedSync } from './post_live_sync.js';

// --- GLOBALNO EKSPONIRANJE EMOJI LOGIKE ---
window.toggleEmojiBox = emoji.toggleEmojiBox;
window.appendEmoji = emoji.appendEmoji;
window.resetEmojiPicker = emoji.resetEmojiPicker;

// --- GLOBALNO EKSPONIRANJE KOMENTARA ---
window.submitComment = comments.submitComment;
window.instantDeleteComment = comments.instantDeleteComment;
window.toggleReplies = comments.toggleReplies;
window.prepareReply = comments.prepareReply;

// ==========================================================
// UI Modul - Otvaranje glavnog pregleda objave
// ==========================================================
// NOVI SISTEM: Prima 9 čistih argumenata
window.openPostModal = (url, type, desc, dbId, authorName, authorPic, profileUrl, date, isOwner) => {
    // Resetuj emoji picker ako postoji
    if (typeof window.resetEmojiPicker === 'function') {
        window.resetEmojiPicker();
    }

    // Direktno prosleđivanje čistih vrednosti u UI modul
    ui.openPostModal(url, type, desc, dbId, authorName, authorPic, profileUrl, date, isOwner);

    // Fokus na input komentara uz mali delay radi glatkoće
    setTimeout(() => {
        const commentInput = document.getElementById('main-comment-input');
        if (commentInput) {
            window.lastActiveInput = commentInput;
        }
    }, 300);
};

// --- OSTALE GLOBALNE FUNKCIJE ---
window.closePostModal = ui.closePostModal;
window.toggleZoom = zoom.toggleZoom;
window.closeZoom = zoom.closeZoom;
window.showDeleteConfirmation = del.showDeleteConfirmation;
window.closeDeleteModal = del.closeDeleteModal;
window.handleLike = actions.handleLike;
window.handleSave = actions.handleSave;
window.handleLikeFromModal = actions.handleLikeFromModal;
window.handleSaveFromModal = actions.handleSaveFromModal;
window.explodeFromElement = effects.explodeFromElement;

// --- INICIJALIZACIJA PRI UČITAVANJU ---
document.addEventListener('DOMContentLoaded', () => {
    zoom.initZoomListeners();
    comments.initCommentListeners();
    emoji.initEmojiListeners();
    initEscapeListener();
    startLiveStatsUpdate();
    initFeedSync();

    console.log("🚀 SISTEM: Moduli učitani i spremni.");
});