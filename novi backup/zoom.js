// ==========================================================
// FUNKCIJE ZA ZOOM (FULLSCREEN + SLIDER) - FINALNA VERZIJA
// ==========================================================

export function toggleZoom(url, type) {
    const overlay = document.getElementById('zoom-overlay');
    const container = document.getElementById('zoom-content-container');

    if (overlay && container) {
        // --- FIX: PAUZIRANJE VIDEA U POZADINI (MODALU) ---
        const backgroundModal = document.querySelector('.modal-box');
        if (backgroundModal) {
            const backgroundVideo = backgroundModal.querySelector('video');
            if (backgroundVideo) {
                backgroundVideo.pause();
                console.log("⏸️ Pozadinski video pauziran.");
            }
        }

        // TELEPORTACIJA: Na body zbog izbegavanja ograničenja širine
        if (overlay.parentElement !== document.body) {
            document.body.appendChild(overlay);
        }

        // STILIZACIJA OVERLAY-A
        Object.assign(overlay.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            width: 'auto',
            height: '100vh',
            padding: '0',
            margin: '0',
            zIndex: '2147483647',
            backgroundColor: 'black',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        });

        let contentHTML = '';
        const mediaStyle = `style="width: 100%; height: 100%; object-fit: contain; display: block; margin: 0; padding: 0; border: none;"`;

        // --- DEFINICIJA STILIZOVANOG CLOSE DUGMETA (Fix za veličinu i dupli X) ---
        const closeBtnStyle = `
            position: absolute;
            top: 24px;
            right: 24px;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: rgba(0, 0, 0, 0.4);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: rgba(255, 255, 255, 0.7);
            cursor: pointer;
            z-index: 2147483648;
            transition: all 0.3s ease;
        `;

        // Funkcija za hover efekat (dodajemo je direktno u HTML string)
        const closeBtnHTML = `
            <button onclick="event.stopPropagation(); closeZoom();" 
                    style="${closeBtnStyle}" 
                    onmouseover="this.style.background='#ef4444'; this.style.color='white'; this.style.borderColor='#ef4444';" 
                    onmouseout="this.style.background='rgba(0,0,0,0.4)'; this.style.color='rgba(255,255,255,0.7)'; this.style.borderColor='rgba(255,255,255,0.1)';"
                    class="zoom-close-trigger">
                <span class="material-icons" style="font-size: 24px;">close</span>
            </button>`;

        if (type === 'video') {
            contentHTML = `
                <div class="relative group" style="width: 100%; height: 100%; background: black; overflow: hidden; display: flex; align-items: center; justify-content: center;">
                    <video id="zoom-video" 
                            src="${url}" 
                            preload="auto" 
                            loop 
                            playsinline 
                            ${mediaStyle}
                            class="bg-black"></video>
                    
                    <div class="video-slider-container z-50" style="bottom: 30px; left: 50%; transform: translateX(-50%); position: absolute; width: 85%;">
                        <input type="range" id="zoom-video-slider" class="video-slider" min="0" max="100" value="0">
                    </div>

                    ${closeBtnHTML}
                </div>`;
        } else {
            contentHTML = `
                <div style="width: 100%; height: 100%; background: black; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;">
                    <img src="${url}" ${mediaStyle}>
                    ${closeBtnHTML}
                </div>`;
        }

        container.innerHTML = contentHTML;

        // Prikaz i blokada skrola
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        document.body.style.overflow = 'hidden';
        document.body.style.paddingRight = '0px';

        // Fullscreen aktivacija
        if (overlay.requestFullscreen) {
            overlay.requestFullscreen({ navigationUI: "hide" }).catch(err => console.warn("FS error:", err));
        } else if (overlay.webkitRequestFullscreen) {
            overlay.webkitRequestFullscreen();
        }

        if (type === 'video') {
            const zv = document.getElementById('zoom-video');
            const zs = document.getElementById('zoom-video-slider');

            if (zv && zs) {
                zv.oncanplay = () => {
                    setTimeout(() => {
                        zv.play().catch(e => console.log("Zoom play blocked:", e));
                    }, 400);
                };

                zv.ontimeupdate = () => {
                    if (zv.duration) {
                        zs.value = (zv.currentTime / zv.duration) * 100;
                    }
                };

                zs.oninput = () => {
                    if (zv.duration) {
                        zv.currentTime = (zs.value / 100) * zv.duration;
                    }
                };

                zs.onclick = (e) => e.stopPropagation();
            }
        }
    }
}

export function closeZoom() {
    const overlay = document.getElementById('zoom-overlay');
    const container = document.getElementById('zoom-content-container');

    console.log("🎬 Zatvaram Zoom i čistim resurse...");

    const zv = document.getElementById('zoom-video');
    if (zv) {
        zv.pause();
        zv.src = "";
        zv.load();
        zv.remove();
    }

    // Izlazak iz FS moda ako je aktivan
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => { });
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        }
    }

    if (overlay) {
        overlay.classList.replace('flex', 'hidden');
        overlay.style.display = 'none';
    }

    if (container) container.innerHTML = '';

    document.body.style.overflow = '';
    document.body.style.paddingRight = '';

    const modalToggle = document.getElementById('post-modal');
    if (modalToggle) {
        modalToggle.focus();
    }
}

export function initZoomListeners() {
    const handleExit = () => {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            closeZoom();
        }
    };

    document.addEventListener('fullscreenchange', handleExit);
    document.addEventListener('webkitfullscreenchange', handleExit);
}