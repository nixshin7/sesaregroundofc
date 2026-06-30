function filterArchive(type, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const grid = document.getElementById('main-grid') || document.getElementById('posts-wrapper');
    if (!grid) return;

    const normalizedType = (type || 'all').trim().toLowerCase();
    grid.dataset.activeFilter = normalizedType;
    grid.style.display = 'flex';
    grid.style.opacity = '1';
    grid.style.visibility = 'visible';
    grid.style.pointerEvents = '';

    const posts = grid.querySelectorAll('.post-card-item');
    let hasVisible = false;

    posts.forEach(post => {
        const postType = (post.dataset.type || '').trim().toLowerCase();
        const visible = normalizedType === 'all' || postType === normalizedType;
        post.style.display = visible ? 'block' : 'none';
        if (visible) hasVisible = true;
    });

    if (typeof updateEmptyState === 'function') {
        updateEmptyState(hasVisible, normalizedType);
    }
}

function initArchiveFilter() {
    const grid = document.getElementById('main-grid') || document.getElementById('posts-wrapper');
    if (!grid) return;

    const activeFilter = (window.DJANGO_ACTIVE_FILTER || grid.dataset.activeFilter || 'all').trim().toLowerCase();
    const targetBtn = document.getElementById('btn-' + activeFilter) || document.getElementById('btn-all');

    filterArchive(activeFilter, targetBtn);
    if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

window.filterArchive = filterArchive;
window.initArchiveFilter = initArchiveFilter;


