// ============================================
// Mobile nav toggle
// ============================================
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
});

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
    });
});

// ============================================
// Active nav link on scroll
// ============================================
const sections = ['home', 'shop', 'offers', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);

const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if(entry.isIntersecting){
            const id = entry.target.id;
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.toggle('active', link.dataset.section === id);
            });
        }
    });
}, { threshold: 0.4 });

sections.forEach(section => navObserver.observe(section));

// ============================================
// Search and filter
// ============================================
const cards = document.querySelectorAll('.jersey-card');
const searchInput = document.getElementById('searchInput');
const filterChips = document.querySelectorAll('.filter-chip');
const emptyState = document.getElementById('emptyState');

let activeRegion = 'all';
let searchTerm = '';

function applyFilters(){
    let anyVisible = false;
    cards.forEach(card => {
        const matchesRegion = activeRegion === 'all' || card.dataset.region === activeRegion;
        const matchesSearch = card.dataset.name.includes(searchTerm.toLowerCase());
        const show = matchesRegion && matchesSearch;
        card.style.display = show ? '' : 'none';
        if(show) anyVisible = true;
    });
    emptyState.hidden = anyVisible;
}

searchInput.addEventListener('input', e => {
    searchTerm = e.target.value.trim();
    applyFilters();
});

filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
        filterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeRegion = chip.dataset.region;
        applyFilters();
    });
});

// ============================================
// Size selection visual
// ============================================
cards.forEach(card => {
    const sizeChips = card.querySelectorAll('.size-chip');
    sizeChips.forEach(chip => {
        chip.addEventListener('click', () => {
            sizeChips.forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');
            card.dataset.selectedSize = chip.dataset.size;
        });
    });
});

// ============================================
// Newsletter form
// ============================================
const newsletterForm = document.getElementById('newsletterForm');
const newsletterEmail = document.getElementById('newsletterEmail');
const newsletterMessage = document.getElementById('newsletterMessage');

newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const value = newsletterEmail.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    newsletterMessage.classList.remove('success', 'error');

    if(isValid){
        newsletterMessage.textContent = "You're on the list! Watch for matchday alerts.";
        newsletterMessage.classList.add('success');
        newsletterEmail.value = '';
    }else{
        newsletterMessage.textContent = 'Enter a valid email address.';
        newsletterMessage.classList.add('error');
    }
});

// ============================================
// Scroll reveal
// ============================================
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if(entry.isIntersecting){
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

revealEls.forEach(el => revealObserver.observe(el));

cards.forEach(card => {
    const qtyValue = card.querySelector('.qty-value');
    card.querySelector('[data-action="dec"]').addEventListener('click', () => {
        let qty = parseInt(qtyValue.textContent, 10);
        qty = Math.max(1, qty - 1);
        qtyValue.textContent = qty;
    });
    card.querySelector('[data-action="inc"]').addEventListener('click', () => {
        let qty = parseInt(qtyValue.textContent, 10);
        qty = Math.min(9, qty + 1);
        qtyValue.textContent = qty;
    });
 
    card.querySelector('.add-btn').addEventListener('click', () => {
        const size = card.dataset.selectedSize;
        const teamName = card.querySelector('h3').textContent;
 
        if(!size){
            card.classList.add('shake');
            setTimeout(() => card.classList.remove('shake'), 400);
            showToast('Pick a size before adding to your kit bag.');
            return;
        }
 
        const qty = parseInt(qtyValue.textContent, 10);
        const price = parseFloat(card.dataset.price);
        const image = card.querySelector('img').src;
        const lineId = card.dataset.id + '-' + size;
 
        const existing = cart.find(item => item.lineId === lineId);
        if(existing){
            existing.qty += qty;
        }else{
            cart.push({ lineId, name: teamName, size, price, qty, image });
        }
 
        renderCart();
        openDrawer();
        showToast(`Added ${teamName} (Size ${size}) to your kit bag.`);
    });
});