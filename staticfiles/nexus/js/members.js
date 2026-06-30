/**
 * members.js
 * Handle member list toggling and visibility limits
 */

document.addEventListener('DOMContentLoaded', function () {
    // Selekcija elemenata
    const btn = document.getElementById('toggle-members-btn');
    const toggleContainer = document.getElementById('toggle-container');
    const container = document.getElementById('members-container');
    const icon = document.getElementById('toggle-icon');
    const text = document.getElementById('toggle-text');

    // Funkcija koja proverava da li dugme treba da bude vidljivo
    function checkVisibility() {
        const cards = document.querySelectorAll('.member-card');
        const width = window.innerWidth;
        const total = cards.length;

        // Granice: Desktop (iznad 768px) limit je 4, Mobilni je 3
        const limit = (width <= 768) ? 3 : 4;

        if (total > limit) {
            toggleContainer.classList.remove('hidden');
            toggleContainer.classList.add('flex');
        } else {
            toggleContainer.classList.add('hidden');
            toggleContainer.classList.remove('flex');
        }
    }

    // Inicijalna provera pri učitavanju
    checkVisibility();

    // Provera pri svakoj promeni veličine prozora (Responsive check)
    window.addEventListener('resize', checkVisibility);

    // Klik na dugme (Prikaži / Sakrij)
    if (btn) {
        btn.addEventListener('click', function () {
            const cards = document.querySelectorAll('.member-card');

            // Proveravamo stanje poslednje kartice da znamo da li smo prošireni
            const lastCard = cards[cards.length - 1];
            const isShowingAll = lastCard.classList.contains('show-all');

            if (!isShowingAll) {
                // PRIKAŽI SVE
                cards.forEach(card => card.classList.add('show-all'));
                icon.style.transform = 'rotate(180deg)';
                text.innerText = 'SAKRIJ ČLANOVE';
            } else {
                // SAKRIJ VIŠAK
                cards.forEach(card => card.classList.remove('show-all'));
                icon.style.transform = 'rotate(0deg)';
                text.innerText = 'PRIKAŽI SVE ČLANOVE';

                // Skrolovanje nazad na početak sekcije (Offset -100px za bolji pregled)
                const scrollOffset = container.getBoundingClientRect().top + window.pageYOffset - 100;
                window.scrollTo({
                    top: scrollOffset,
                    behavior: 'smooth'
                });
            }
        });
    }
});