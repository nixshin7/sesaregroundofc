// static/nexus/js/loader.js

// Obrisali smo updateCounts() jer Django (views.py) vec salje tacne brojeve 
// koje smo ispisali direktno u HTML-u preko {{ count_all }} itd.

const WRAPPER_SELECTOR = '#main-grid, #posts-wrapper';

function getWrapper() {
    return document.querySelector(WRAPPER_SELECTOR);
}

function getLoader() {
    return document.getElementById('grid-loader');
}

function hideWrapper() {
    const wrapper = getWrapper();
    if (!wrapper) return;
    wrapper.style.display = 'none';
    wrapper.style.opacity = '0';
    wrapper.style.visibility = 'hidden';
    wrapper.style.pointerEvents = 'none';
}

function revealWrapper() {
    const wrapper = getWrapper();
    if (!wrapper) return;
    wrapper.classList.remove('opacity-0', 'pointer-events-none');
    wrapper.style.transition = 'opacity 0.4s ease';
    wrapper.style.display = '';
    wrapper.style.opacity = '1';
    wrapper.style.visibility = 'visible';
    wrapper.style.pointerEvents = '';
}

function finishLoading() {
    const loader = document.getElementById('grid-loader');
    const wrapperEl = document.getElementById('main-grid') || document.getElementById('posts-wrapper');

    const showContent = () => {
        revealWrapper(wrapperEl);

        const activeFilter = (wrapperEl?.dataset.activeFilter || 'all').trim();
        document.querySelectorAll('.post-card-item').forEach(post => {
            const postType = post.dataset.type;
            post.style.display = (activeFilter === 'all' || postType === activeFilter) ? 'block' : 'none';
        });

        if (typeof initArchiveFilter === 'function') {
            initArchiveFilter();
        }
    };

    if (loader) {
        loader.style.transition = 'opacity 0.3s ease';
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.remove();
            showContent();
        }, 300);
        return;
    }

    showContent();
}

window.addEventListener('DOMContentLoaded', hideWrapper);
if (document.readyState !== 'loading') {
    hideWrapper();
}

if (document.readyState === 'complete') {
    stopLoader();
} else {
    window.addEventListener('load', stopLoader);
}
setTimeout(() => {
    if (document.getElementById('grid-loader')) {
        stopLoader();
    }
}, 5000);