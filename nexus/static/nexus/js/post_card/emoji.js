// emoji.js
import { submitComment } from './comments.js';

function getTargetInput() {
    const addPostModal = document.getElementById('addPostModal');
    if (addPostModal && !addPostModal.classList.contains('hidden')) {
        return document.getElementById('postDescription');
    }
    return window.lastActiveInput || document.getElementById('main-comment-input');
}

export function appendEmoji(emoji, event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    const input = getTargetInput();
    if (!input) return;

    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
    const text = input.value;
    const textBefore = text.slice(0, start);
    const lastSymbol = [...textBefore].pop();

    let contentToInsert = emoji;
    if (textBefore.length > 0 && lastSymbol !== ' ' && lastSymbol !== undefined) {
        if (!/\p{Extended_Pictographic}/u.test(lastSymbol)) {
            contentToInsert = ' ' + emoji;
        }
    }

    input.value = text.slice(0, start) + contentToInsert + text.slice(end);
    setTimeout(() => {
        input.focus();
        const newPos = start + contentToInsert.length;
        input.setSelectionRange(newPos, newPos);
    }, 10);
}

export function toggleEmojiBox(event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }

    const btn = event.currentTarget || event.target.closest('.open-emoji-trigger');
    if (!btn) return;

    const isInViewModal = btn.closest('.post-modal-container') || btn.closest('.fiksni-footer-mobilni');
    const pickerId = isInViewModal ? 'emoji-picker-wrapper' : 'add-post-emoji-picker';
    const picker = document.getElementById(pickerId);

    if (!picker) return;

    const isHidden = picker.classList.contains('hidden') || picker.style.display === 'none';

    if (isHidden) {
        resetEmojiPicker();
        picker.classList.remove('hidden');
        picker.style.setProperty('display', 'flex', 'important');

        if (pickerId === 'emoji-picker-wrapper') {
            picker.style.position = 'fixed';
            picker.style.zIndex = '9999999';
            const rect = btn.getBoundingClientRect();
            const pickerWidth = 320;
            picker.style.bottom = (window.innerHeight - rect.top + 10) + 'px';
            let leftPos = rect.left - (pickerWidth / 2) + (rect.width / 2);
            if (leftPos < 10) leftPos = 10;
            if (leftPos + pickerWidth > window.innerWidth) leftPos = window.innerWidth - pickerWidth - 10;
            picker.style.left = leftPos + 'px';
            picker.style.top = 'auto';
            picker.style.right = 'auto';
        } else {
            picker.style.position = 'absolute';
            picker.style.inset = '0';
            picker.style.width = '100%';
            picker.style.height = '100%';
            picker.style.zIndex = '100';
            picker.style.left = '0';
            picker.style.top = '0';
            picker.style.bottom = '0';
            picker.style.right = '0';
        }

        setTimeout(() => {
            const searchInput = picker.querySelector('#emojiSearch');
            if (searchInput) {
                searchInput.value = '';
                searchInput.focus();
                // Pokrećemo inicijalni search da resetujemo stanja
                searchEmojis({ target: searchInput });
            }
        }, 50);
    } else {
        resetEmojiPicker();
    }
}

export function resetEmojiPicker() {
    const pickers = document.querySelectorAll('#emoji-picker-wrapper, #add-post-emoji-picker');
    pickers.forEach(p => {
        p.classList.add('hidden');
        p.style.setProperty('display', 'none', 'important');
    });
}

/**
 * FINALNA FUNKCIJA ZA PRETRAGU - Nexus Style
 */
export function searchEmojis(event) {
    const input = (event && event.target) ? event.target : document.getElementById('emojiSearch');
    if (!input) return;

    const filter = input.value.toLowerCase().trim();
    const picker = input.closest('.full-wrapper') || input.closest('#emoji-picker-wrapper') || input.closest('#add-post-emoji-picker');
    if (!picker) return;

    const contentWrapper = picker.querySelector('.emoji-content-wrapper') || picker.querySelector('#emojiContent');
    const groups = picker.querySelectorAll('.emoji-group');
    let foundAnyGlobal = false;

    // Prolazimo kroz svaku grupu posebno
    groups.forEach(group => {
        const title = group.querySelector('.emoji-title');
        const buttons = group.querySelectorAll('.emoji-btn');
        let hasMatchInGroup = false;

        buttons.forEach(btn => {
            const name = (btn.getAttribute('data-name') || btn.innerText || "").toLowerCase();
            if (name.includes(filter)) {
                btn.style.display = "flex";
                hasMatchInGroup = true;
                foundAnyGlobal = true;
            } else {
                btn.style.display = "none";
            }
        });

        // 1. Sakrivamo naslov grupe ("Chaos & Fire") ako korisnik kuca
        if (title) {
            title.style.display = (filter === "") ? "block" : "none";
        }

        // 2. Grupa ostaje vidljiva samo ako ima bar jedan smajli koji odgovara,
        // ALI: ako je filter prazan, sve grupe moraju biti vidljive
        group.style.display = (filter === "" || hasMatchInGroup) ? "block" : "none";
    });

    // 3. Rukovanje porukom ako ništa nije nađeno
    let noResultsMsg = picker.querySelector('.no-results-msg');
    if (!foundAnyGlobal && filter !== "") {
        if (!noResultsMsg) {
            noResultsMsg = document.createElement('div');
            noResultsMsg.className = 'no-results-msg uppercase text-blue-500/40 text-[10px] tracking-[0.3em] text-center py-20 w-full font-bold';
            noResultsMsg.innerHTML = '✦ Misija Neuspešna ✦<br><span style="font-size: 8px; opacity: 0.6; margin-top: 5px; display: block;">Arsenali su prazni</span>';
            if (contentWrapper) contentWrapper.appendChild(noResultsMsg);
        }
        noResultsMsg.style.display = 'block';
    } else {
        if (noResultsMsg) noResultsMsg.style.display = 'none';
    }
}

export function initEmojiListeners() {
    document.addEventListener('focusin', (e) => {
        if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') {
            if (e.target.id !== 'emojiSearch') window.lastActiveInput = e.target;
        }
    });

    // Centralizovani input listener
    document.addEventListener('input', (e) => {
        if (e.target.id === 'emojiSearch') {
            searchEmojis(e);
        }
    });

    document.addEventListener('click', (event) => {
        const allPickers = document.querySelectorAll('#emoji-picker-wrapper, #add-post-emoji-picker');
        allPickers.forEach(picker => {
            const isEmojiBtn = event.target.closest('.open-emoji-trigger');
            if (!picker.classList.contains('hidden')) {
                if (!picker.contains(event.target) && !isEmojiBtn) resetEmojiPicker();
            }
        });
    });
}

window.toggleEmojiBox = toggleEmojiBox;
window.appendEmoji = appendEmoji;
window.resetEmojiPicker = resetEmojiPicker;
window.searchEmojis = searchEmojis;

initEmojiListeners();