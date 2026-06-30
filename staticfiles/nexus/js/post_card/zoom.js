// ==========================================================
// FUNKCIJE ZA ZOOM (FULLSCREEN + SLIDER) - FINALNA VERZIJA
// ==========================================================

// Pamti da li treba mutovati originalni zvuk videa (kad korisnik ima
// zamensku muziku izabranu pri uploadu). Postavlja se iz ui.js pre poziva toggleZoom.
let muteOriginalAudio = false;

export function toggleZoom(url, type, startTime = 0, muteOriginal = false) {
    muteOriginalAudio = muteOriginal;

    const overlay = document.getElementById('zoom-overlay');
    const container = document.getElementById('zoom-content-container');

    if (overlay && container) {
        // --- KLJUČNI FIX ZA ŠTUCANJE: Potpuno oslobađanje resursa modala ---
        const mv = document.getElementById('modal-main-video');
        if (mv) {
            mv.pause();
            mv.removeAttribute('src'); // Čisti buffer i zvuk potpuno
            mv.load();
            console.log("⏸️ Modal video očišćen radi sprečavanja štucanja.");
        }

        // TELEPORTACIJA: Na body zbog izbegavanja ograničenja širine
        if (overlay.parentElement !== document.body) {
            document.body.appendChild(overlay);
        }

        // STILIZACIJA OVERLAY-A
        Object.assign(overlay.style, {
            position: 'fixed',
            top: '0', left: '0', right: '0', bottom: '0',
            width: 'auto', height: '100vh', padding: '0', margin: '0',
            zIndex: '2147483647', backgroundColor: 'black',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        });

        let contentHTML = '';
        const mediaStyle = `style="width: 100%; height: 100%; object-fit: contain; display: block; margin: 0; padding: 0; border: none;"`;

        const closeBtnStyle = `position: absolute; top: 24px; right: 24px; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); border: 1px solid rgba(255, 255, 255, 0.1); color: rgba(255, 255, 255, 0.7); cursor: pointer; z-index: 2147483648; transition: all 0.3s ease;`;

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
                <div class="relative group" style="width: 100vw; height: 100vh; background: black; overflow: hidden; display: flex; align-items: center; justify-content: center; box-sizing: border-box;">
                    <video id="zoom-video" src="${url}" preload="auto" loop playsinline style="width: 100%; height: 100%; object-fit: contain;"></video>
                    
                    <div class="video-slider-container" style="bottom: 0px; left: 0px; right: 0px; width: 100%; position: absolute; height: 10px; padding: 0; margin: 0;">
                        <input type="range" id="zoom-video-slider" class="video-slider" min="0" max="100" value="0">
                    </div>
                    ${closeBtnHTML}
                </div>`;

        } else {
            contentHTML = `<div style="width: 100%; height: 100%; background: black; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;"><img src="${url}" ${mediaStyle}>${closeBtnHTML}</div>`;
        }

        container.innerHTML = contentHTML;
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        document.body.style.overflow = 'hidden';

        if (overlay.requestFullscreen) {
            overlay.requestFullscreen({ navigationUI: "hide" }).catch(() => { });
        }

        if (type === 'video') {
            const zv = document.getElementById('zoom-video');
            const zs = document.getElementById('zoom-video-slider');

            if (zv) {
                // Ako korisnik ima zamensku muziku izabranu, originalni zvuk
                // videa ostaje mutovan i u zoom prikazu (muzika svira nezavisno)
                if (muteOriginalAudio) {
                    zv.muted = true;
                }

                zv.onloadedmetadata = () => { zv.currentTime = startTime; };
                zv.oncanplay = () => {
                    setTimeout(() => {
                        zv.play().catch(e => console.log("Zoom play blocked:", e));
                    }, 100);
                };
                zv.ontimeupdate = () => { if (zv.duration) zs.value = (zv.currentTime / zv.duration) * 100; };
                zs.oninput = () => { if (zv.duration) zv.currentTime = (zs.value / 100) * zv.duration; };
                zs.onclick = (e) => e.stopPropagation();
            }
        }
    }
}

export function closeZoom() {
    const overlay = document.getElementById('zoom-overlay');
    const container = document.getElementById('zoom-content-container');
    const zv = document.getElementById('zoom-video');
    const mv = document.getElementById('modal-main-video');

    if (zv && mv) {
        const lastTime = zv.currentTime;
        const videoSrc = zv.src;

        // VRAĆAMO VIDEO U MODAL
        mv.src = videoSrc;
        mv.load();

        mv.onloadedmetadata = () => {
            mv.currentTime = lastTime;

            // Ako je zamenska muzika aktivna, video OSTAJE mutovan.
            // Originalni zvuk se vraca samo ako korisnik NIJE izabrao zamensku muziku.
            if (muteOriginalAudio) {
                mv.muted = true;
            } else {
                mv.muted = false;
                mv.volume = 1;
            }

            mv.play().catch((err) => {
                console.warn("Modal play failed on return:", err);
            });
        };
    }

    // Čišćenje Zoom videa
    if (zv) {
        zv.pause();
        zv.src = "";
        zv.load();
        zv.remove();
    }

    // Izlazak iz Fullscreen-a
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
}

export function initZoomListeners() {
    const handleExit = () => {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            closeZoom();
        }
    };
    document.addEventListener('fullscreenchange', handleExit);
}