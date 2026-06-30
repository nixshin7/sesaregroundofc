// ==========================================================
// 9. AUTOMATSKO OSVEŽAVANJE FEED-A (LIVE SYNC) - LIMIT 3
// ==========================================================

export function initFeedSync() {
    const container = document.getElementById('main-feed-container');

    // Ako nismo na početnoj strani (nema feed kontejnera), izađi
    if (!container) return;

    // Pokreni interval na svakih 5 sekundi
    setInterval(() => syncFeed(container), 5000);

    // Pokreni jednom odmah pri učitavanju stranice
    syncFeed(container);
}

async function syncFeed(container) {
    const currentCards = document.querySelectorAll('[id^="post-card-"]');
    const params = new URLSearchParams();

    // Prikupljamo ID-eve trenutnih kartica da server zna šta već imamo
    currentCards.forEach(el => {
        const cleanId = el.id.replace('post-card-', '');
        params.append('existing_ids[]', cleanId);
    });

    // Vremenski marker za nove objave
    const ts = window.latestPostTimestamp || "0";
    params.append('last_timestamp', ts);

    try {
        const res = await fetch(`/check-new-posts/?${params.toString()}`);
        if (!res.ok) throw new Error("Server error: " + res.status);

        const data = await res.json();

        // 1. UKLANJANJE OBRISANIH OBJAVA
        if (data.deleted_ids && data.deleted_ids.length > 0) {
            data.deleted_ids.forEach(id => {
                const el = document.getElementById(`post-card-${id}`);
                if (el) {
                    el.closest('.post-card-item')?.remove();
                    console.log(`Sync: Uklonjen obrisani post ${id}`);
                }
            });
        }

        // 2. DODAVANJE NOVIH OBJAVA
        if (data.new_posts && data.new_posts.length > 0) {
            // Ažuriramo globalni timestamp najnovijom objavom
            window.latestPostTimestamp = data.new_posts[0].timestamp;

            // Ubacujemo nove objave na vrh (reverse da bi sačuvali hronologiju)
            data.new_posts.reverse().forEach(post => {
                if (!document.getElementById(`post-card-${post.id}`)) {
                    container.insertAdjacentHTML('afterbegin', post.html);
                    console.log(`Sync: Dodat nov post ${post.id}`);
                }
            });

            // 3. STROGO OGRANIČAVANJE NA 3 OBJAVE
            const allPosts = container.querySelectorAll('.post-card-item');
            if (allPosts.length > 3) {
                for (let i = 3; i < allPosts.length; i++) {
                    allPosts[i].remove();
                }
                console.log("Sync: Feed limitiran na 3 najnovije objave.");
            }
        }
    } catch (err) {
        console.warn("Live Sync Problem:", err);
    }
}