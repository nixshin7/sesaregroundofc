/* nexus/js/main.js */
document.addEventListener('DOMContentLoaded', function () {
    console.log("Main Dashboard Loaded.");

    // 1. Logika za Back to Top
    const backToTopBtn = document.querySelector('a[href="#top"]');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.style.opacity = '1';
            } else {
                backToTopBtn.style.opacity = '0.7';
            }
        });
    }

    // 2. Logika za pomeranje dugmeta iznad futera
    const scrollBtn = document.querySelector('button[onclick*="scrollTo"]');
    const footer = document.querySelector('.footer-line-container');

    if (scrollBtn && footer) {
        window.addEventListener('scroll', () => {
            const footerRect = footer.getBoundingClientRect();
            const windowHeight = window.innerHeight;

            if (footerRect.top < windowHeight) {
                const offset = windowHeight - footerRect.top + 20;
                scrollBtn.style.bottom = `${offset}px`;
            } else {
                scrollBtn.style.bottom = '40px';
            }
        });
    }
});