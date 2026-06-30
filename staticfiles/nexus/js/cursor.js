/* --- FINALNI CURSOR.JS --- */
document.addEventListener('DOMContentLoaded', () => {
    if (window.innerWidth <= 1024) return;

    const cursor = document.querySelector('.custom-cursor');
    const glow = document.querySelector('.cursor-glow');
    const modalToggle = document.getElementById('post-modal');

    if (!cursor || !glow) return;

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let glowX = 0, glowY = 0;
    let lastTime = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true });

    function animate(currentTime) {
        if (!lastTime) lastTime = currentTime;
        const deltaTime = (currentTime - lastTime) / 16.66;
        lastTime = currentTime;

        const isModalOpen = modalToggle && modalToggle.checked;

        if (isModalOpen) {
            // U MODALU: Kursor je fiksiran za miš 1:1 (Nema kašnjenja)
            cursorX = mouseX;
            cursorY = mouseY;
            // Glow i dalje može malo da kasni radi efekta, ali ubrzano
            glowX += (mouseX - glowX) * Math.min(0.4 * deltaTime, 1);
            glowY += (mouseY - glowY) * Math.min(0.4 * deltaTime, 1);
        } else {
            // VAN MODALA: Standardni smooth efekat
            cursorX += (mouseX - cursorX) * Math.min(0.40 * deltaTime, 1);
            cursorY += (mouseY - cursorY) * Math.min(0.40 * deltaTime, 1);
            glowX += (mouseX - glowX) * Math.min(0.20 * deltaTime, 1);
            glowY += (mouseY - glowY) * Math.min(0.20 * deltaTime, 1);
        }

        cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
        glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
});