import { activePostId, currentMediaType, getCookie } from './utils.js';

// ==========================================================
// 5. COMMENTS
// ==========================================================

export function loadComments(type, id, targetCommentId = null) {
    const container = document.getElementById('comments-container-inner');
    if (!container) return;

    fetch(`/comments/get/${type}/${id}/`)
        .then(res => res.text())
        .then(html => {
            container.innerHTML = html;

            if (targetCommentId) {
                // Povećavamo broj pokušaja jer DOM-u treba vremena da renderuje listu
                let attempts = 0;
                const checkInterval = setInterval(() => {
                    const targetElement = document.getElementById(`comment-box-${targetCommentId}`);
                    attempts++;

                    if (targetElement) {
                        clearInterval(checkInterval);

                        // 1. KLJUČNI KORAK: Nađi roditeljski 'replies-container' u kom se nalazi ovaj reply
                        const repliesBox = targetElement.closest('.replies-container');

                        if (repliesBox) {
                            // Izvuci ID glavnog komentara iz ID-ja kontejnera (npr. replies-5 -> 5)
                            const parentId = repliesBox.id.replace('replies-', '');

                            // 2. SAKRIJ SVE OSTALE GLAVNE KOMENTARE (identično tvojoj toggleReplies logici)
                            const allMainComments = document.querySelectorAll('.comment-item-wrapper');
                            allMainComments.forEach(c => {
                                if (c.id !== `comment-box-${parentId}`) {
                                    c.classList.add('comment-hidden');
                                } else {
                                    c.classList.remove('comment-hidden');
                                }
                            });

                            // 3. PRIKAŽI KONTEJNER SA ODGOVORIMA (skini .hidden)
                            repliesBox.classList.remove('hidden');

                            // 4. OSVEŽI DUGME NA RODITELJU
                            const toggleIcon = document.getElementById(`toggle-icon-${parentId}`);
                            const toggleText = document.getElementById(`toggle-text-${parentId}`);
                            if (toggleIcon) toggleIcon.innerText = 'subdirectory_arrow_right';
                            if (toggleText) toggleText.innerText = 'SAKRIJ ODGOVORE';

                            // 5. SKROLOVANJE - Čekamo da se tvoj CSS (max-height 0.4s) završi
                            setTimeout(() => {
                                targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });

                                // Blic efekt (highlight)
                                targetElement.classList.add('bg-blue-500/20');
                                setTimeout(() => {
                                    targetElement.classList.remove('bg-blue-500/20');
                                }, 2000);
                            }, 500);
                        }
                    } else if (attempts > 20) {
                        clearInterval(checkInterval);
                    }
                }, 100);
            }
        })
        .catch(err => console.error("Greška:", err));
}

export function submitComment() {
    const input = document.getElementById('main-comment-input');
    const picker = document.getElementById('emoji-picker-wrapper');

    if (!input) return;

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

    // 2. INSTANT PRIKAZ (UX)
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

    input.value = '';
    input.dataset.parentId = '';
    input.placeholder = "OSTAVI KOMENTAR...";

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

export function instantDeleteComment(commentId) {
    const commentEl = document.getElementById(`comment-box-${commentId}`);
    if (commentEl) {
        commentEl.remove();
        fetch(`/delete-comment/${commentId}/`, {
            method: 'POST',
            headers: { 'X-CSRFToken': getCookie('csrftoken') }
        });
    }
}

export function toggleReplies(id) {
    const repliesBox = document.getElementById(`replies-${id}`);
    if (!repliesBox) return;

    const allComments = document.querySelectorAll('.comment-item-wrapper');

    if (!repliesBox.classList.contains('hidden')) {
        repliesBox.classList.add('hidden');
        allComments.forEach(c => c.classList.remove('comment-hidden'));
        return;
    }

    allComments.forEach(c => {
        if (c.id !== `comment-box-${id}`) {
            c.classList.add('comment-hidden');
        } else {
            c.classList.remove('comment-hidden');
        }
    });

    repliesBox.classList.remove('hidden');
}

export function prepareReply(commentId, username) {
    const input = document.getElementById('main-comment-input');
    if (!input) return;
    input.dataset.parentId = commentId;
    input.value = `@${username} `;
    input.focus();
}

/**
 * Listeneri za input polje - poziva se u manager.js
 */
export function initCommentListeners() {
    const mainInput = document.getElementById('main-comment-input');
    if (mainInput) {
        mainInput.addEventListener('input', function () {
            if (this.value === '') this.dataset.parentId = '';
        });
    }
}