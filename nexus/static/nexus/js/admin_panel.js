// nexus/js/admin_panel.js

document.addEventListener('DOMContentLoaded', function () {

    // 1. COLLAPSE LOGIKA (STRELICE)
    const triggers = document.querySelectorAll('.collapse-trigger');

    triggers.forEach(trigger => {
        trigger.addEventListener('click', function () {
            const targetType = this.getAttribute('data-target');
            const parentCard = this.closest('.admin-card');
            // Popravka selektora da preciznije hvata redove
            const hiddenRows = parentCard.querySelectorAll(`.member-row.hidden-row, .member-row.expanded-row`);
            const arrow = this.querySelector('.arrow-icon');

            const isExpanding = !arrow.classList.contains('rotated');

            hiddenRows.forEach(row => {
                if (isExpanding) {
                    row.style.display = 'flex';
                    row.classList.add('expanded-row');
                    row.classList.remove('hidden-row');
                } else {
                    row.style.display = 'none';
                    row.classList.add('hidden-row');
                    row.classList.remove('expanded-row');
                }
            });

            arrow.classList.toggle('rotated');
        });
    });

    // 2. SEARCH LOGIKA
    const searchInput = document.getElementById('memberSearch');
    const noResults = document.getElementById('noResults');
    const searchQuerySpan = document.getElementById('searchQuery');

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            const filter = this.value.toLowerCase().trim(); // Dodat .trim() da prazna mesta ne kvare pretragu
            const sections = document.querySelectorAll('.section-to-filter');
            let anyResultFound = false;

            sections.forEach(section => {
                const rows = section.querySelectorAll('.member-row');
                let foundInSection = false;

                rows.forEach(row => {
                    // Pretražujemo sav tekst unutar user-info-wrapper (tako hvata i username i real name)
                    const userInfo = row.querySelector('.user-info-wrapper').textContent.toLowerCase();

                    if (userInfo.includes(filter)) {
                        row.style.setProperty('display', 'flex', 'important'); // Dodat !important da CSS ne blokira prikaz
                        foundInSection = true;
                        anyResultFound = true;
                    } else {
                        row.style.display = "none";
                    }
                });

                // Sakrij celu sekciju ako u njoj nema ništa, prikaži ako ima
                section.style.display = foundInSection ? "block" : "none";

                // Sakrij strelicu dok traje pretraga jer nam ne treba
                const trigger = section.querySelector('.collapse-trigger');
                if (trigger) {
                    trigger.style.display = filter.length > 0 ? "none" : "flex";
                }
            });

            // Ako se obriše pretraga, vrati sve na prvobitno (prva 3 vidljiva)
            if (filter.length === 0) {
                resetView();
            }

            noResults.style.display = (!anyResultFound && filter.length > 0) ? "block" : "none";
            searchQuerySpan.textContent = filter;
        });
    }

    function resetView() {
        const sections = document.querySelectorAll('.section-to-filter');
        sections.forEach(section => {
            section.style.display = "block";
            const rows = section.querySelectorAll('.member-row');
            const arrow = section.querySelector('.arrow-icon');
            const isExpanded = arrow?.classList.contains('rotated');

            rows.forEach((row, index) => {
                // Ako pretraga ne traje, vraćamo na početno stanje
                if (index < 3 || isExpanded) {
                    row.style.display = "flex";
                } else {
                    row.style.display = "none";
                }
            });
        });
    }
});



document.addEventListener("DOMContentLoaded", function () {
    const triggers = document.querySelectorAll('.loading-trigger');

    triggers.forEach(trigger => {
        trigger.addEventListener('click', function () {
            // Pronalazimo najbližu admin-card u kojoj se nalazi dugme
            const parentCard = this.closest('.admin-card');
            if (parentCard) {
                const spinner = parentCard.querySelector('.login-spinner');
                if (spinner) {
                    spinner.classList.add('active');
                }
                // Dodajemo fade efekt na karticu da se vidi da je "zauzeta"
                parentCard.style.opacity = "0.7";
                parentCard.style.pointerEvents = "none";
            }
        });
    });
});