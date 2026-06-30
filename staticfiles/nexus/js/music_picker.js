// music_picker.js

let currentAudio = null;
let currentBtn = null;

window.toggleMusicPanel = function () {
    const panel = document.getElementById('music-panel');
    if (panel) panel.classList.toggle('hidden');
};

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('music-search-input');
    const resultsContainer = document.getElementById('music-results');

    const removeOriginalCheckbox = document.getElementById('music-remove-original');
    const deezerWarning = document.getElementById('deezer-warning');

    const trackIdInput = document.getElementById('id_spotify_id_pesme');
    const trackNameInput = document.getElementById('id_spotify_naziv_pesme');

    let debounceTimer;

    if (!searchInput || !resultsContainer) return;

    // WARNING checkbox
    if (removeOriginalCheckbox && deezerWarning) {
        removeOriginalCheckbox.addEventListener('change', () => {
            deezerWarning.classList.toggle('hidden', !removeOriginalCheckbox.checked);
        });
    }

    // SEARCH INPUT
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();

        clearTimeout(debounceTimer);

        if (query.length < 3) {
            resultsContainer.innerHTML = '';
            return;
        }

        debounceTimer = setTimeout(async () => {
            try {
                const response = await fetch(`/search-spotify/?q=${encodeURIComponent(query)}`);

                if (!response.ok) throw new Error("Server error");

                const data = await response.json();

                renderResults(data.results || []);

            } catch (error) {
                console.error("Greška u pretrazi:", error);
            }
        }, 300);
    });

    // RENDER RESULTS
    function renderResults(tracks) {
        resultsContainer.innerHTML = '';

        if (!tracks || tracks.length === 0) {
            resultsContainer.innerHTML =
                '<p class="p-2 text-sm text-blue-500/50">Nema rezultata</p>';
            return;
        }

        tracks.forEach(track => {
            const div = document.createElement('div');

            div.className =
                'result-item flex items-center justify-between gap-2 p-2 cursor-pointer hover:bg-blue-900/20 transition-all';

            div.innerHTML = `
                <div class="flex items-center gap-2 min-w-0">
                    <img src="${track.image}" class="w-8 h-8 object-cover rounded">
                    <span class="text-xs text-white uppercase truncate">
                        ${track.name}
                    </span>
                </div>

                <button type="button"
                        class="play-btn text-blue-400 text-lg"
                        data-preview="${track.preview || ''}">
                    ▶
                </button>
            `;

            // =========================
            // SELECT TRACK (CLICK ROW)
            // =========================
            div.addEventListener('click', (e) => {
                if (e.target.closest('.play-btn')) return;

                if (trackIdInput) trackIdInput.value = track.id;
                if (trackNameInput) trackNameInput.value = track.name;

                const panel = document.getElementById('music-panel');
                const selected = document.getElementById('music-selected');
                const collapsed = document.getElementById('music-collapsed');
                const wrapper = document.getElementById('music-remove-original-wrapper');

                if (panel) panel.classList.add('hidden');
                if (selected) selected.classList.remove('hidden');
                if (collapsed) collapsed.classList.add('hidden');
                if (wrapper) wrapper.classList.remove('hidden');

                const img = document.getElementById('music-selected-img');
                const name = document.getElementById('music-selected-name');

                if (img) img.src = track.image;
                if (name) name.innerText = track.name;
            });

            // =========================
            // PLAY PREVIEW BUTTON
            // =========================
            const playBtn = div.querySelector('.play-btn');

            if (playBtn) {
                playBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    const url = playBtn.dataset.preview;
                    if (!url) return;

                    playPreview(url, playBtn);
                });
            }

            resultsContainer.appendChild(div);
        });
    }
});


// =========================
// GLOBAL PREVIEW PLAYER
// =========================
function playPreview(previewUrl, btn) {
    if (!previewUrl) return;

    // stop current audio
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }

    // toggle same button
    if (currentBtn === btn) {
        btn.innerText = '▶';
        currentBtn = null;
        return;
    }

    // reset previous button
    if (currentBtn) {
        currentBtn.innerText = '▶';
    }

    currentAudio = new Audio(previewUrl);
    currentAudio.play().catch(err => console.log("Audio error:", err));

    currentBtn = btn;
    btn.innerText = '⏸';

    currentAudio.onended = () => {
        btn.innerText = '▶';
        currentAudio = null;
        currentBtn = null;
    };
}


// =========================
// REMOVE MUSIC
// =========================
window.removeSelectedMusic = function () {
    const idInput = document.getElementById('id_spotify_id_pesme');
    const nameInput = document.getElementById('id_spotify_naziv_pesme');

    if (idInput) idInput.value = '';
    if (nameInput) nameInput.value = '';

    const selected = document.getElementById('music-selected');
    const collapsed = document.getElementById('music-collapsed');
    const wrapper = document.getElementById('music-remove-original-wrapper');
    const search = document.getElementById('music-search-input');

    if (selected) selected.classList.add('hidden');
    if (collapsed) collapsed.classList.remove('hidden');
    if (wrapper) wrapper.classList.add('hidden');
    if (search) search.value = '';

    const checkbox = document.getElementById('music-remove-original');
    const warning = document.getElementById('deezer-warning');

    if (checkbox) checkbox.checked = false;
    if (warning) warning.classList.add('hidden');

    // stop audio if playing
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }

    currentBtn = null;
};