// ==========================================================
// 9. AUTOMATSKO OSVEŽAVANJE FEED-A (TURBO LIVE SYNC)
// ==========================================================

export function initFeedSync() {
    const container = document.getElementById('main-feed-container');
    if (!container) return;

    let syncTimer;
    const scheduleSync = () => {
        syncTimer = setTimeout(async () => {
            await syncFeed(container);
            scheduleSync();
        }, 5000);
    };

    syncFeed(container).then(() => scheduleSync());
}

async function syncFeed(container) {
    // Provera da li je modal otvoren (opciono, možeš koristiti isModalOpen za pauziranje ako želiš)
    const isModalOpen = document.getElementById('post-modal')?.checked;

    const currentCards = container.querySelectorAll('.post-card-item');
    const params = new URLSearchParams();

    const existingIds = Array.from(currentCards).map(el => {
        const card = el.querySelector('[id^="post-card-"]');
        return card ? card.id.replace('post-card-', '') : null;
    }).filter(id => id !== null);

    existingIds.forEach(id => params.append('existing_ids[]', id));

    // Šaljemo timestamp i informaciju da želimo uvek da imamo 3 objave
    params.append('last_timestamp', window.latestPostTimestamp || "0");
    params.append('limit', '3');

    try {
        const res = await fetch(`/check-new-posts/?${params.toString()}`, {
            priority: 'low'
        });
        if (!res.ok) return;

        const data = await res.json();

        requestAnimationFrame(() => {
            // 1. UKLANJANJE OBRISANIH
            if (data.deleted_ids?.length > 0) {
                data.deleted_ids.forEach(id => {
                    const card = document.getElementById(`post-card-${id}`);
                    card?.closest('.post-card-item')?.remove();
                });
            }

            // 2. DODAVANJE OBJAVA (Nove + Dopunske za popunjavanje do 3)
            if (data.new_posts?.length > 0) {
                // Uzimamo timestamp prvog u nizu (server šalje sortirano)
                const newestIncomingTs = data.new_posts[0].timestamp;
                const currentGlobalTs = parseFloat(window.latestPostTimestamp || 0);

                // Ažuriramo globalni marker samo ako je stiglo nešto ZAISTA novije
                if (newestIncomingTs > currentGlobalTs) {
                    window.latestPostTimestamp = newestIncomingTs;
                }

                // Ubacujemo objave
                data.new_posts.reverse().forEach(post => {
                    if (!document.getElementById(`post-card-${post.id}`)) {
                        const postTs = parseFloat(post.timestamp);

                        // LOGIKA ZA POPUNJAVANJE:
                        // Ako je post noviji ili isti kao trenutni vrh, ide na početak
                        // Ako je stariji, znači da je dopuna za obrisano mesto i ide na kraj
                        if (postTs >= currentGlobalTs) {
                            container.insertAdjacentHTML('afterbegin', post.html);
                        } else {
                            container.insertAdjacentHTML('beforeend', post.html);
                        }
                    }
                });
            }

            // 3. STROGO OGRANIČAVANJE NA 3 NAJNOVIJE
            // Ovo radimo nakon svih izmena da počistimo višak ako ga ima
            const allPosts = container.querySelectorAll('.post-card-item');
            if (allPosts.length > 3) {
                for (let i = 3; i < allPosts.length; i++) {
                    allPosts[i].remove();
                }
            }
        });

    } catch (err) {
        console.warn("Live Sync Problem:", err);
    }
}