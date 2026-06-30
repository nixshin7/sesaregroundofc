import { activePostId } from './utils.js';

// ==========================================================
// 8. LIVE STATS UPDATE (OSVEŽAVANJE BROJEVA + IKONICA)
// ==========================================================

export function startLiveStatsUpdate() {
    setInterval(() => {
        // 1. Nalazimo sve ID-eve postova koji su trenutno na ekranu
        const postElements = document.querySelectorAll('[id^="like-count-"]');
        const ids = Array.from(postElements).map(el => el.id.replace('like-count-', ''));

        // Dodaj i aktivni post iz modala ako postoji
        if (activePostId) {
            if (!ids.includes(String(activePostId))) {
                ids.push(String(activePostId));
            }
        }

        if (ids.length === 0) return;

        const params = new URLSearchParams();
        ids.forEach(id => params.append('ids[]', id));

        // 2. Šaljemo zahtev serveru
        fetch(`/update-stats/?${params.toString()}`)
            .then(res => res.json())
            .then(data => {
                if (!data.results) return;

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