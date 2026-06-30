import * as utils from './utils.js';
import * as ui from './ui.js';
import * as actions from './actions.js';
import * as zoom from './zoom.js';
import * as del from './delete.js';
import * as comments from './comments.js';
import * as emoji from './emoji.js';
import * as effects from './effects.js'; // Dodato: Effects modul
import { initEscapeListener } from './escape_button.js';
import { startLiveStatsUpdate } from './stats.js';
import { initFeedSync } from './post_live_sync.js';

// ==========================================================
// GLOBALNO EKSPONIRANJE ZA HTML (window objekat)
// ==========================================================

// Emoji modul
window.toggleEmojiBox = emoji.toggleEmojiBox;
window.appendEmoji = emoji.appendEmoji;

// Comments modul
window.submitComment = comments.submitComment;
window.instantDeleteComment = comments.instantDeleteComment;
window.toggleReplies = comments.toggleReplies;
window.prepareReply = comments.prepareReply;

// UI modul (Modal)
window.openPostModal = ui.openPostModal;
window.closePostModal = ui.closePostModal;

// Zoom modul
window.toggleZoom = zoom.toggleZoom;
window.closeZoom = zoom.closeZoom;

// Delete modul
window.showDeleteConfirmation = del.showDeleteConfirmation;
window.closeDeleteModal = del.closeDeleteModal;

// Actions modul (Lajkovi i Save)
window.handleLike = actions.handleLike;
window.handleSave = actions.handleSave;
window.handleLikeFromModal = actions.handleLikeFromModal;
window.handleSaveFromModal = actions.handleSaveFromModal;

// Effects modul (Konfete/Animacije)
window.explodeFromElement = effects.explodeFromElement; // Dodato za onmousedown u HTML-u

// ==========================================================
// INICIJALIZACIJA MODULA PRI UČITAVANJU
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
    // Pokretanje specifičnih osluškivača iz modula
    zoom.initZoomListeners();
    comments.initCommentListeners();
    emoji.initEmojiListeners();

    // Aktiviranje Escape taster logike
    initEscapeListener();

    // Live sistemi
    startLiveStatsUpdate(); // Lajkovi i brojevi (Polling)
    initFeedSync();         // Sinhronizacija objava (Limit 3)

    console.log("🚀 SESAREGROUNDOFC SISTEM: Svi moduli su uspešno učitani i aktivni!");
});