/* --- LOGIKA ZA NAVIGACIJU I MENU --- */
const toggle = document.getElementById('mobile-menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const mainContent = document.getElementById('main-content');
const footerWrap = document.getElementById('footer-wrap');
const body = document.body;

function updateUI() {
    if (toggle && toggle.checked) {
        mobileMenu.classList.add('active');
        if (mainContent) mainContent.style.filter = "blur(20px) brightness(0.2)";
        if (footerWrap) footerWrap.style.filter = "blur(20px) brightness(0.2)";
        body.classList.add('menu-open');
    } else if (toggle) {
        mobileMenu.classList.remove('active');
        if (mainContent) mainContent.style.filter = "none";
        if (footerWrap) footerWrap.style.filter = "none";
        body.classList.remove('menu-open');
    }
}

if (toggle) {
    toggle.addEventListener('change', updateUI);
}