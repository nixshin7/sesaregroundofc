// ==========================================================
// EFFECTS MODUL (CONFETTI)
// ==========================================================

export function explodeFromElement(element, type) {
    if (!element || typeof confetti !== 'function') return;

    const iconSpan = element.querySelector('.material-icons');
    if (!iconSpan) return;

    const isActivating = iconSpan.innerText.includes('_border');
    if (!isActivating) return;

    const rect = element.getBoundingClientRect();

    let finalColors = (type === 'heart')
        ? ['#FF0000', '#000000']
        : ['#FFD700', '#000000'];

    confetti({
        particleCount: 30,
        spread: 70,
        origin: {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight
        },
        colors: finalColors,
        gravity: 1.2,
        scalar: 0.9,
        ticks: 120,
        zIndex: 200000,
        shapes: ['square']
    });
}

// Eksponiramo za HTML onmousedown
window.explodeFromElement = explodeFromElement;