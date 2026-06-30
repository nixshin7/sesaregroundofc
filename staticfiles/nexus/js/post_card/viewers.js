// ==========================================================
// VIEWERS MODUL (Slide-in sa desna na levo - Premium animacija)
// ==========================================================

let activeViewersPopup = null;
let activeTriggerEl = null;
let fetchAbortController = null;
let closeTimeout = null;

function createViewersPopup(triggerEl) {
    const cardEl = triggerEl.closest('.post-item');
    if (!cardEl) return null;

    const popup = document.createElement('div');
    
    // Inicijalno je postavljen skroz desno (translate-x-full) i nevidljiv (opacity-0)
    popup.className = 'viewers-popup absolute bg-[#0f0f0f]/95 backdrop-blur-md z-[50] p-4 overflow-y-auto overflow-x-hidden custom-scrollbar transition-all duration-300 transform translate-x-full opacity-0';
    
    // Precizno pokrivanje 1:1 unutar kartice
    popup.style.top = '0px';
    popup.style.left = '0px';
    popup.style.width = '100%';
    popup.style.height = '100%';
    
    // Koristimo identično zaobljenje kao i tvoja kartica (inherit vuče sa roditelja .post-item)
    popup.style.borderRadius = 'inherit'; 
    // Dodatni trik: blaga spoljašnja senka unutar samog popupa koja gasi bilo kakav luft ili "probijanje" slike u ćoškovima
    popup.style.boxShadow = 'inset 0 0 0 1px rgba(255,255,255,0.05)';

    popup.innerHTML = `<div class="flex justify-center items-center h-full opacity-50"><span class="loading loading-spinner loading-md text-white"></span></div>`;

    popup.addEventListener('mouseenter', () => {
        if (closeTimeout) clearTimeout(closeTimeout);
    });

    popup.addEventListener('mouseleave', () => {
        startCloseTimeout();
    });

    cardEl.appendChild(popup);
    
    // KLJUČNI POPRAVAK ZA ANIMACIJU: Mala pauza od 10ms daje pretraživaču fore da pokrene glatku animaciju ulaska
    setTimeout(() => {
        if (popup) {
            popup.classList.remove('translate-x-full', 'opacity-0');
        }
    }, 10);

    return popup;
}

function startCloseTimeout() {
    if (closeTimeout) clearTimeout(closeTimeout);
    closeTimeout = setTimeout(() => {
        removeViewersPopup();
    }, 200);
}

function removeViewersPopup() {
    if (fetchAbortController) {
        fetchAbortController.abort();
        fetchAbortController = null;
    }
    if (activeViewersPopup) {
        const popupToRemove = activeViewersPopup;
        // Glatko klizi nazad udesno i fejdovaće napolje
        popupToRemove.classList.add('translate-x-full', 'opacity-0');
        setTimeout(() => popupToRemove.remove(), 300);
        activeViewersPopup = null;
        activeTriggerEl = null;
    }
}

function handleMouseEnter(event) {
    if (closeTimeout) clearTimeout(closeTimeout);

    const triggerEl = event.currentTarget;
    const id = triggerEl.dataset.id;
    const type = triggerEl.dataset.type;

    if (!id || !type) return;
    if (activeTriggerEl === triggerEl) return;
    
    if (activeViewersPopup) {
        activeViewersPopup.remove();
        activeViewersPopup = null;
    }

    activeTriggerEl = triggerEl;
    activeViewersPopup = createViewersPopup(triggerEl);
    if (!activeViewersPopup) return;
    
    fetchAbortController = new AbortController();

    fetch(`/viewers/${type}/${id}/`, { signal: fetchAbortController.signal })
        .then(res => res.json())
        .then(data => {
            if (!activeViewersPopup) return;

            if (data.error) {
                activeViewersPopup.innerHTML = `<div class="flex items-center justify-center h-full"><p class="text-white/40 text-[11px] uppercase">${data.error}</p></div>`;
                return;
            }

            if (!data.viewers || data.viewers.length === 0) {
                activeViewersPopup.innerHTML = `<div class="flex items-center justify-center h-full"><p class="text-white/40 text-[11px] uppercase">Niko još nije pogledao</p></div>`;
                return;
            }

            const htmlSadrzaj = `
                <div class="viewers-flex-container" style="display: flex; flex-wrap: wrap; gap: 8px; width: 100%; box-sizing: border-box;">
                    ${data.viewers.map(v => {
                        const safeUsername = String(v.username).replace(/[<>&"']/g, '');
                        return `
                            <a href="/profil-korisnika/${safeUsername}/" class="flex items-center gap-2 py-2 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/10 transition-colors border border-white/5" style="flex: 1 1 calc(50% - 8px); min-w-[110px]; box-sizing: border-box; height: 40px;" onclick="event.stopPropagation();">
                                <img src="${v.profile_pic}" class="w-6 h-6 rounded-full object-cover shrink-0 block border border-white/10" alt="">
                                <span class="text-[11px] text-white/90 uppercase font-['Sniglet'] truncate block min-w-0 flex-1 leading-none" style="text-align: left;">${safeUsername}</span>
                            </a>
                        `;
                    }).join('')}
                </div>
            `;
            
            activeViewersPopup.innerHTML = htmlSadrzaj;
        })
        .catch(err => {
            if (err.name === 'AbortError') return;
            if (activeViewersPopup) {
                activeViewersPopup.innerHTML = `<div class="flex items-center justify-center h-full"><p class="text-red-400 text-[11px] uppercase">Greška pri učitavanju</p></div>`;
            }
        });
}

export function initViewersHover() {
    const triggers = document.querySelectorAll('.viewers-trigger');
    triggers.forEach(trigger => {
        trigger.removeEventListener('mouseenter', handleMouseEnter);
        trigger.addEventListener('mouseenter', handleMouseEnter);

        trigger.addEventListener('mouseleave', () => {
            startCloseTimeout();
        });
    });
}