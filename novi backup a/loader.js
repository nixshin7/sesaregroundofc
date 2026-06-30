// static/nexus/js/loader.js

// Obrisali smo updateCounts() jer Django (views.py) vec salje tacne brojeve 
// koje smo ispisali direktno u HTML-u preko {{ count_all }} itd.

function filterArchive(type, btn) {
    // 1. Vizuelna promena aktivnog taba
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const posts = document.querySelectorAll('.real-post');
    let hasVisible = false;

    // 2. Filtriranje objava
    posts.forEach(p => {
        // Provera tipa (pazimo da se dataset.type poklapa sa onim iz HTML-a)
        if (type === 'all' || p.dataset.type === type) {
            p.style.display = 'block';
            hasVisible = true;
        } else {
            p.style.display = 'none';
        }
    });

    // 3. LOGIKA ZA EMPTY STATE (Material Icons)
    const emptyState = document.getElementById('empty-state');
    const emptyText = document.getElementById('empty-text');
    const emptyIcon = document.getElementById('empty-icon');

    if (emptyState) {
        if (!hasVisible) {
            emptyState.classList.remove('hidden');
            emptyState.style.display = 'flex';

            if (type === 'image') {
                emptyText.innerText = "Nema dostupnih slika";
                emptyIcon.innerText = "no_photography";
            } else if (type === 'video') {
                emptyText.innerText = "Nema dostupnih snimaka";
                emptyIcon.innerText = "videocam_off";
            } else {
                emptyText.innerText = "Nema objava za prikaz";
                emptyIcon.innerText = "folder_off";
            }
        } else {
            emptyState.classList.add('hidden');
            emptyState.style.display = 'none';
        }
    }
}

function stopLoader() {
    console.log("Prekidam loader i prikazujem sadrzaj...");
    const loader = document.getElementById('grid-loader');
    const posts = document.querySelectorAll('.real-post');

    // Sakrij loader
    if (loader) loader.style.display = 'none';

    // Prikazi postove (samo one koji treba da budu tu inicijalno)
    posts.forEach(p => {
        p.style.display = 'block';
    });

    // Proveravamo da li je arhiva potpuno prazna
    if (posts.length === 0) {
        const activeBtn = document.querySelector('.tab-btn.active');
        filterArchive('all', activeBtn);
    }
}

// 1. DOMContentLoaded je najbrzi
document.addEventListener('DOMContentLoaded', stopLoader);

// 2. Backup ako se neka slika zaglavi
setTimeout(stopLoader, 1500);

// 3. Finalni load
window.addEventListener('load', stopLoader);