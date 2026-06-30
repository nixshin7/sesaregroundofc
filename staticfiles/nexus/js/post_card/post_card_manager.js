import * as utils from './utils.js';
import * as ui from './ui.js';
import * as actions from './actions.js';
import * as zoom from './zoom.js';
import * as del from './delete.js';
import * as comments from './comments.js';
import * as emoji from './emoji.js';
import * as effects from './effects.js';
import * as viewers from './viewers.js';
import { initEscapeListener } from './escape_button.js';
import { startLiveStatsUpdate } from './stats.js';
import { initFeedSync } from './post_live_sync.js';

import { registerView } from './actions.js';


// ==========================================================
// GLOBAL EXPORTS
// ==========================================================
window.toggleEmojiBox = emoji.toggleEmojiBox;
window.appendEmoji = emoji.appendEmoji;
window.resetEmojiPicker = emoji.resetEmojiPicker;

window.submitComment = comments.submitComment;
window.instantDeleteComment = comments.instantDeleteComment;
window.toggleReplies = comments.toggleReplies;
window.prepareReply = comments.prepareReply;


// ==========================================================
// MODAL LOCK (sprečava dupli open)
// ==========================================================
let modalLock = false;


// ==========================================================
// OPEN POST MODAL
// ==========================================================
window.openPostModal = (
    url,
    type,
    desc,
    dbId,
    authorName,
    authorPic,
    profileUrl,
    date,
    isOwner,
    targetCommentId = null,
    musicUrl = null,
    musicName = null,
    removeAudio = false
) => {

    // 🔥 zaštita od duplog otvaranja
    if (modalLock) return;
    modalLock = true;

    console.log("OPEN POST:", dbId, type);

    if (typeof window.resetEmojiPicker === 'function') {
        window.resetEmojiPicker();
    }

    ui.openPostModal(
        url,
        type,
        desc,
        dbId,
        authorName,
        authorPic,
        profileUrl,
        date,
        isOwner,
        targetCommentId,
        musicUrl,
        musicName,
        removeAudio
    );

    // ==========================================================
    // VIEW SYSTEM (INSTANT + SAFE)
    // ==========================================================
    if (dbId && type) {
        console.log("🔥 VIEW SENT:", dbId, type);
        registerView(dbId, type);
    }

    // ==========================================================
    // VIEWERS HOVER REINIT
    // ==========================================================
    if (typeof viewers.initViewersHover === 'function') {
        viewers.initViewersHover();
    }

    // ==========================================================
    // FOCUS COMMENT INPUT
    // ==========================================================
    setTimeout(() => {
        const commentInput = document.getElementById('main-comment-input');
        if (commentInput) {
            window.lastActiveInput = commentInput;
        }
    }, 200);

    // 🔥 unlock modal nakon kratkog delay-a
    setTimeout(() => {
        modalLock = false;
    }, 300);
};


// ==========================================================
// GLOBAL ACTIONS
// ==========================================================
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

window.initViewersHover = viewers.initViewersHover;


// ==========================================================
// INIT
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    zoom.initZoomListeners();
    comments.initCommentListeners();
    emoji.initEmojiListeners();
    initEscapeListener();
    startLiveStatsUpdate();
    initFeedSync();

    if (typeof viewers.initViewersHover === 'function') {
        viewers.initViewersHover();
    }

    console.log("🚀 SISTEM: Moduli učitani i spremni.");
});