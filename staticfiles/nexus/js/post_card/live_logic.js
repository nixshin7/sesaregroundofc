import { activePostId, currentMediaType } from './utils.js';

export function startLiveStatsUpdate() {
    setInterval(() => {
        const postElements = document.querySelectorAll('[id^="like-count-"]');
        const ids = Array.from(postElements).map(el => el.id.replace('like-count-', ''));

        if (activePostId && !ids.includes(String(activePostId))) {
            ids.push(activePostId);
        }

        if (ids.length === 0) return;

        const params = new URLSearchParams();
        ids.forEach(id => params.append('ids[]', id));

        fetch(`/update-stats/?${params.toString()}`)
            .then(res => res.json())
            .then(data => {
                data.results.forEach(stat => {
                    // Tvoja logika za osvežavanje feed-a, modala i profila...
                    const updateUI = (prefix, id, stat) => {
                        const l = document.getElementById(`${prefix}like-count-${id}`);
                        if (l) l.innerText = stat.likes_count;
                        // ... i tako dalje za sve ikone i brojeve iz tvog originalnog koda
                    };
                    // Ovde ubaci sav onaj document.getElementById kod koji si poslao
                });
            })
            .catch(err => console.warn("Greška u pollingu:", err));
    }, 5000);
}

export function syncFeed() {
    const container = document.getElementById('main-feed-container');
    if (!container) return;

    const currentCards = document.querySelectorAll('[id^="post-card-"]');
    const params = new URLSearchParams();
    currentCards.forEach(el => params.append('existing_ids[]', el.id.replace('post-card-', '')));
    params.append('last_timestamp', window.latestPostTimestamp || "0");

    fetch(`/check-new-posts/?${params.toString()}`)
        .then(res => res.json())
        .then(data => {
            // Tvoja logika za brisanje i dodavanje novih postova...
            if (data.new_posts && data.new_posts.length > 0) {
                window.latestPostTimestamp = data.new_posts[0].timestamp;
                data.new_posts.reverse().forEach(post => {
                    if (!document.getElementById(`post-card-${post.id}`)) {
                        container.insertAdjacentHTML('afterbegin', post.html);
                    }
                });
                // Ograničavanje na 6
            }
        });
}