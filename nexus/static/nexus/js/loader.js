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

    wrapper.style.transition = 'opacity 0.4s ease';
    wrapper.style.display = '';
    wrapper.style.opacity = '1';
    wrapper.style.visibility = 'visible';
    wrapper.style.pointerEvents = '';
}

function finishLoading() {
    const loader = getLoader();

    const showContent = () => {
        revealWrapper();

        // Prepusti archive.js da odradi filter i empty-state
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

// Sakrij grid čim DOM bude spreman
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideWrapper);
} else {
    hideWrapper();
}

// Kada se sve učita, ukloni loader
if (document.readyState === 'complete') {
    finishLoading();
} else {
    window.addEventListener('load', finishLoading);
}

// Fallback ako se nešto zaglavi
setTimeout(() => {
    if (getLoader()) {
        finishLoading();
    }
}, 5000);