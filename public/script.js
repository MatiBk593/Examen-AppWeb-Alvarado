const API_BASE = "https://www.cheapshark.com/api/1.0";
let state = { page: 0, storeID: "1", sortBy: "Deal Rating", isLoading: false, isSearchMode: false };

const elements = {
    grid: document.getElementById('games-grid'),
    loader: document.getElementById('loader-container'),
    errorMsg: document.getElementById('error-message'),
    errorText: document.getElementById('error-text'),
    loadMoreBtn: document.getElementById('load-more-btn'),
    searchInput: document.getElementById('search-input'),
    searchBtn: document.getElementById('search-btn'),
    storeFilter: document.getElementById('store-filter'),
    sortFilter: document.getElementById('sort-filter'),
    modal: {
        container: document.getElementById('detail-modal'),
        panel: document.getElementById('modal-panel'),
        img: document.getElementById('modal-img'),
        title: document.getElementById('modal-title'),
        normalPrice: document.getElementById('modal-normal-price'),
        salePrice: document.getElementById('modal-sale-price'),
        link: document.getElementById('modal-link'),
        closeBtn: document.getElementById('close-modal')
    }
};

document.addEventListener('DOMContentLoaded', () => loadDeals());

elements.searchBtn.addEventListener('click', handleSearch);
elements.searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSearch(); });
elements.storeFilter.addEventListener('change', (e) => { state.storeID = e.target.value; resetAndReload(); });
elements.sortFilter.addEventListener('change', (e) => { state.sortBy = e.target.value; resetAndReload(); });
elements.loadMoreBtn.addEventListener('click', () => { state.page++; loadDeals(true); });
elements.modal.closeBtn.addEventListener('click', closeModal);
elements.modal.container.addEventListener('click', (e) => { if (e.target === elements.modal.container) closeModal(); });

function resetAndReload() {
    state.page = 0;
    state.isSearchMode = false;
    elements.grid.innerHTML = '';
    elements.loadMoreBtn.classList.add('hidden');
    loadDeals();
}

async function loadDeals(append = false) {
    if (state.isLoading) return;
    toggleLoading(true); toggleError(false);
    try {
        const url = `${API_BASE}/deals?storeID=${state.storeID}&pageNumber=${state.page}&pageSize=12&sortBy=${state.sortBy}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('API Error');
        const data = await res.json();
        
        if (data.length === 0 && !append) toggleError(true, "No hay ofertas disponibles.");
        else {
            if (!append) elements.grid.innerHTML = '';
            renderGames(data, false);
            elements.loadMoreBtn.classList.toggle('hidden', data.length < 12);
        }
    } catch (error) {
        console.error(error);
        toggleError(true, "Error de conexión."); 
    } finally { toggleLoading(false); }
}

async function handleSearch() {
    const term = elements.searchInput.value.trim();
    if (!term) return;
    state.isSearchMode = true;
    elements.grid.innerHTML = '';
    elements.loadMoreBtn.classList.add('hidden');
    toggleLoading(true); toggleError(false);
    try {
        const res = await fetch(`${API_BASE}/games?title=${encodeURIComponent(term)}&limit=20`);
        const data = await res.json();
        if (data.length === 0) toggleError(true, `No se encontraron juegos: "${term}"`);
        else renderGames(data, true);
    } catch (error) { toggleError(true, "Error al buscar."); } 
    finally { toggleLoading(false); }
}

function renderGames(gamesList, isSearchResult) {
    const fragment = document.createDocumentFragment();
    gamesList.forEach(game => {
        const gameInfo = {
            title: game.title || game.external,
            thumb: game.thumb || "https://via.placeholder.com/400x200?text=No+Image",
            salePrice: game.salePrice || game.cheapest,
            normalPrice: game.normalPrice || "N/A",
            dealID: game.dealID || game.cheapestDealID,
            savings: game.savings ? Math.round(game.savings) : 0
        };
        
        const card = document.createElement('div');
        card.className = "bg-slate-800 rounded-xl overflow-hidden shadow-lg border border-slate-700 flex flex-col hover:shadow-2xl hover:border-nexus-accent transition-all duration-300 group";
        card.innerHTML = `
            <div class="relative h-48 overflow-hidden bg-black">
                <img src="${gameInfo.thumb}" class="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">
                ${gameInfo.savings > 0 ? `<span class="absolute top-2 right-2 bg-nexus-green text-slate-900 text-xs font-bold px-2 py-1 rounded-full shadow-md">-${gameInfo.savings}%</span>` : ''}
            </div>
            <div class="p-4 flex-grow flex flex-col justify-between">
                <h3 class="text-lg font-bold text-white leading-tight mb-2 line-clamp-2 h-12">${gameInfo.title}</h3>
                <div class="flex items-end justify-between mt-2 border-t border-slate-700 pt-3">
                    <div>
                        ${gameInfo.normalPrice !== "N/A" ? `<span class="text-xs text-gray-500 line-through block">$${gameInfo.normalPrice}</span>` : ''}
                        <span class="text-xl font-bold text-nexus-accent">$${gameInfo.salePrice}</span>
                    </div>
                    <button class="detail-btn bg-slate-700 hover:bg-nexus-accent text-white text-xs uppercase font-bold py-2 px-4 rounded transition-colors">Ver Detalle</button>
                </div>
            </div>`;
        
        card.querySelector('.detail-btn').addEventListener('click', () => openModal(gameInfo));
        fragment.appendChild(card);
    });
    elements.grid.appendChild(fragment);
}

function openModal(data) {
    elements.modal.title.textContent = data.title;
    elements.modal.img.src = data.thumb;
    elements.modal.salePrice.textContent = `$${data.salePrice}`;
    elements.modal.normalPrice.textContent = data.normalPrice !== "N/A" ? `$${data.normalPrice}` : "";
    elements.modal.link.href = `https://www.cheapshark.com/redirect?dealID=${data.dealID}`;
    elements.modal.container.classList.remove('hidden');
}

function closeModal() { elements.modal.container.classList.add('hidden'); }
function toggleLoading(show) { 
    elements.loader.classList.toggle('hidden', !show); 
    elements.loader.classList.toggle('flex', show); 
}
function toggleError(show, message) { 
    elements.errorMsg.classList.toggle('hidden', !show); 
    if(show) elements.errorText.textContent = message; 
}