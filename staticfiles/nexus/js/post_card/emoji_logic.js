// emoji_logic.js

export function toggleEmojiBox(event) {
    if (event) event.stopPropagation();

    const picker = document.getElementById('emoji-picker-wrapper');
    if (!picker) return;

    const isHidden = picker.classList.contains('hidden') || picker.style.display === 'none';

    if (isHidden) {
        picker.classList.remove('hidden');
        picker.style.display = 'block';
    } else {
        picker.classList.add('hidden');
        picker.style.display = 'none';
    }
}

export function appendEmoji(emoji) {
    const input = document.getElementById('main-comment-input');
    if (!input) return;

    const start = input.selectionStart;
    const text = input.value;
    const textBefore = text.slice(0, start);
    const lastSymbol = [...textBefore].pop();

    let contentToInsert = emoji;

    // Logika za razmak (tvoj originalni kod)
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

/**
 * Inicijalizuje listenere za emoji picker (klik van i Enter taster)
 */
export function initEmojiListeners() {
    // ZATVARANJE PICKERA KLIKOM VAN NJEGA
    document.addEventListener('click', (event) => {
        const picker = document.getElementById('emoji-picker-wrapper');
        const emojiBtn = event.target.closest('button[onclick*="toggleEmojiBox"]');

        if (picker && picker.style.display === 'block') {
            if (!picker.contains(event.target) && !emojiBtn) {
                picker.classList.add('hidden');
                picker.style.display = 'none';
            }
        }
    });
}