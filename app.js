// Unsplash API Configuration
const UNSPLASH_ACCESS_KEY = 'LW9Krn9Bgi45RETyFV8xJyOkk9_SX8bys9ozOumEepA';
const UNSPLASH_API_URL = 'https://api.unsplash.com';

// Application state
let currentPage = 1;
let currentQuery = '';
let currentCategory = '';
let favorites = JSON.parse(localStorage.getItem('wallpaperFavorites')) || [];
let downloads = JSON.parse(localStorage.getItem('wallpaperDownloads')) || { total: 0, today: 0, date: new Date().toDateString() };
let dailyVisitors = JSON.parse(localStorage.getItem('dailyVisitors')) || { count: 0, date: new Date().toDateString() };
let isLoading = false;
let currentPhoto = null;
let selectedResolution = 'medium';
let currentTab = 'discover';

// DOM Elements
const wallpapersContainer = document.getElementById('wallpapersContainer');
const categoriesContainer = document.getElementById('categories');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const favoritesSearch = document.getElementById('favoritesSearch');
const clearFavoritesBtn = document.getElementById('clearFavoritesBtn');
const loadingElement = document.getElementById('loading');
const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const modalTitle = document.getElementById('modalTitle');
const modalAuthor = document.getElementById('modalAuthor');
const modalClose = document.getElementById('modalClose');
const setWallpaperBtn = document.getElementById('setWallpaperBtn');
const downloadBtn = document.getElementById('downloadBtn');
const modalFavoriteBtn = document.getElementById('modalFavoriteBtn');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const resolutionOptions = document.getElementById('resolutionOptions');
const totalDownloadsElement = document.getElementById('totalDownloads');
const todayDownloadsElement = document.getElementById('todayDownloads');
const favoritesCountElement = document.getElementById('favoritesCount');
const tabs = document.querySelectorAll('.tab');
const discoverSection = document.getElementById('discoverSection');
const favoritesSection = document.getElementById('favoritesSection');

// Yeni DOM Elementleri
const similarTagsContainer = document.getElementById('similarTagsContainer');
const similarSection = document.getElementById('similarSection');
const heroSearchInput = document.getElementById('heroSearchInput');
const heroSearchBtn = document.getElementById('heroSearchBtn');
const trendingContainer = document.getElementById('trendingContainer');
const mainCategories = document.getElementById('mainCategories');
const deviceCategories = document.getElementById('deviceCategories');
const trendingSection = document.getElementById('trendingSection');
const trendingWallpapersContainer = document.getElementById('trendingWallpapersContainer');
const dailyVisitorsElement = document.getElementById('dailyVisitors');

// Categories for the app
const categories = [
    { name: 'Doğa', value: 'nature' },
    { name: 'Şehir', value: 'city' },
    { name: 'Sanat', value: 'art' },
    { name: 'Teknoloji', value: 'technology' },
    { name: 'Mimari', value: 'architecture' },
    { name: 'Spor', value: 'sports' },
    { name: 'Yemek', value: 'food' },
    { name: 'Hayvanlar', value: 'animals' },
    { name: 'Araçlar', value: 'cars' },
    { name: 'Çiçekler', value: 'flowers' }
];

// YENİ: SEO Optimize Kategoriler
const seoCategories = [
    {
        name: 'Anime Wallpaper',
        value: 'anime',
        description: 'En popüler anime karakterleri ve sahneleri ile duvar kağıtları koleksiyonu',
        icon: 'fas fa-gamepad'
    },
    {
        name: 'Nature',
        value: 'nature',
        description: 'Doğa manzaraları, ormanlar, dağlar ve açık hava wallpaperları',
        icon: 'fas fa-tree'
    },
    {
        name: 'Aesthetic',
        value: 'aesthetic',
        description: 'Estetik ve sanatsal duvar kağıtları ile kişisel tarzınızı yansıtın',
        icon: 'fas fa-palette'
    },
    {
        name: 'Minimal',
        value: 'minimal',
        description: 'Sade ve minimalist tasarımlar ile modern duvar kağıtları',
        icon: 'fas fa-minus'
    },
    {
        name: 'Dark Wallpapers',
        value: 'dark',
        description: 'Koyu tema sevenler için siyah ve koyu renk duvar kağıtları',
        icon: 'fas fa-moon'
    },
    {
        name: 'Neon / Cyberpunk',
        value: 'neon',
        description: 'Neon ışıklar ve cyberpunk temalı futuristik wallpaperlar',
        icon: 'fas fa-lightbulb'
    },
    {
        name: 'Car Wallpapers',
        value: 'cars',
        description: 'Spor arabalar, lüks araçlar ve klasik otomobil duvar kağıtları',
        icon: 'fas fa-car'
    },
    {
        name: 'Space / Galaxy',
        value: 'space',
        description: 'Uzay, galaksiler, gezegenler ve astronomi temalı wallpaperlar',
        icon: 'fas fa-globe'
    }
];

// YENİ: Cihaz Kategorileri
const deviceCategoriesList = [
    { name: 'iPhone 15', value: 'iphone 15 wallpaper', icon: 'fas fa-mobile' },
    { name: 'iPhone 14', value: 'iphone 14 wallpaper', icon: 'fas fa-mobile' },
    { name: 'iPhone 13', value: 'iphone 13 wallpaper', icon: 'fas fa-mobile' },
    { name: 'Samsung S24', value: 'samsung galaxy s24 wallpaper', icon: 'fas fa-mobile' },
    { name: 'Samsung S23', value: 'samsung galaxy s23 wallpaper', icon: 'fas fa-mobile' },
    { name: 'Xiaomi', value: 'xiaomi wallpaper', icon: 'fas fa-mobile' },
    { name: 'Tablet', value: 'tablet wallpaper', icon: 'fas fa-tablet' },
    { name: '4K Ultrawide', value: 'ultrawide wallpaper', icon: 'fas fa-desktop' },
    { name: 'Dual Monitor', value: 'dual monitor wallpaper', icon: 'fas fa-desktop' }
];

// Tag database for recommendations
const tagDatabase = {
    'nature': ['Doğa', 'Manzara', 'Açık Hava', 'Orman', 'Dağ', 'Göl', 'Nehir', 'Yeşil', 'Doğal'],
    'city': ['Şehir', 'Bina', 'Mimari', 'Gökdelen', 'Gece', 'Işıklar', 'Modern', 'Urban'],
    'art': ['Sanat', 'Soyut', 'Renkli', 'Yaratıcı', 'Tasarım', 'Pattern', 'Texture'],
    'technology': ['Teknoloji', 'Futuristik', 'Dijital', 'Kod', 'Yapay Zeka', 'Innovasyon'],
    'architecture': ['Mimari', 'Bina', 'Tasarım', 'Modern', 'Klasik', 'Yapı'],
    'animals': ['Hayvanlar', 'Doğa', 'Vahşi Yaşam', 'Kuş', 'Memeli', 'Evcil'],
    'flowers': ['Çiçek', 'Doğa', 'Renkli', 'Bahçe', 'Botanik', 'Bitki'],
    'cars': ['Araba', 'Araç', 'Motor', 'Hız', 'Lüks', 'Spor'],
    'sports': ['Spor', 'Aktivite', 'Fitness', 'Yarış', 'Takım', 'Rekabet'],
    'food': ['Yemek', 'Mutfak', 'Lezzet', 'Tatlı', 'İçecek', 'Restoran'],
    'anime': ['Anime', 'Manga', 'Japon', 'Çizgi Film', 'Karakter', 'Fantazi'],
    'aesthetic': ['Estetik', 'Sanat', 'Tasarım', 'Yaratıcı', 'Renk', 'Kompozisyon'],
    'minimal': ['Minimal', 'Sade', 'Modern', 'Temiz', 'Basit', 'Şık'],
    'dark': ['Karanlık', 'Siyah', 'Koyu', 'Gece', 'Mistik', 'Gizemli'],
    'neon': ['Neon', 'Cyberpunk', 'Futuristik', 'Işık', 'Renkli', 'Gece'],
    'space': ['Uzay', 'Galaksi', 'Yıldız', 'Gece', 'Evren', 'Astronomi']
};

// Initialize the application
function initApp() {
    updateDailyVisitors();
    renderSEOCategories();
    renderDeviceCategories();
    renderCategories();
    loadTrendingWallpapers();
    loadWallpapers('popular');
    setupEventListeners();
    updateDownloadStats();
    updateFavoritesCount();
    setupFooterEventListeners();
}

// YENİ: Günlük Ziyaretçi Sayacı
function updateDailyVisitors() {
    const today = new Date().toDateString();

    if (dailyVisitors.date !== today) {
        dailyVisitors.count = 0;
        dailyVisitors.date = today;
    }

    dailyVisitors.count++;
    localStorage.setItem('dailyVisitors', JSON.stringify(dailyVisitors));
    if (dailyVisitorsElement) {
        dailyVisitorsElement.textContent = dailyVisitors.count;
    }
}

// YENİ: SEO Kategorilerini Render Et
function renderSEOCategories() {
    if (!mainCategories) return;

    seoCategories.forEach(category => {
        const categoryCard = document.createElement('div');
        categoryCard.className = 'category-card';
        categoryCard.innerHTML = `
            <div class="category-icon">
                <i class="${category.icon}"></i>
            </div>
            <h3>${category.name}</h3>
            <p>${category.description}</p>
        `;

        categoryCard.addEventListener('click', () => {
            currentQuery = category.value;
            currentCategory = '';
            if (searchInput) searchInput.value = category.name;
            if (wallpapersContainer) wallpapersContainer.innerHTML = '';
            currentPage = 1;
            loadWallpapers(category.value);
            showToast(`${category.name} kategorisi yükleniyor...`);

            // Scroll to results
            const discoverSection = document.getElementById('discoverSection');
            if (discoverSection) {
                discoverSection.scrollIntoView({ behavior: 'smooth' });
            }
        });

        mainCategories.appendChild(categoryCard);
    });
}

// YENİ: Cihaz Kategorilerini Render Et
function renderDeviceCategories() {
    if (!deviceCategories) return;

    deviceCategoriesList.forEach(device => {
        const deviceCard = document.createElement('div');
        deviceCard.className = 'device-card';
        deviceCard.innerHTML = `
            <div class="device-icon">
                <i class="${device.icon}"></i>
            </div>
            <h4>${device.name}</h4>
            <span>Optimize Edilmiş</span>
        `;

        deviceCard.addEventListener('click', () => {
            currentQuery = device.value;
            currentCategory = '';
            if (searchInput) searchInput.value = device.name;
            if (wallpapersContainer) wallpapersContainer.innerHTML = '';
            currentPage = 1;
            loadWallpapers(device.value);
            showToast(`${device.name} için wallpaper'lar yükleniyor...`);

            // Scroll to results
            const discoverSection = document.getElementById('discoverSection');
            if (discoverSection) {
                discoverSection.scrollIntoView({ behavior: 'smooth' });
            }
        });

        deviceCategories.appendChild(deviceCard);
    });
}

// YENİ: Trend Wallpaper'ları Yükle
async function loadTrendingWallpapers() {
    if (!trendingContainer) return;

    try {
        const url = `${UNSPLASH_API_URL}/photos?page=1&per_page=8&order_by=popular&client_id=${UNSPLASH_ACCESS_KEY}`;
        const response = await fetch(url);
        const photos = await response.json();

        renderTrendingWallpapers(photos);
    } catch (error) {
        console.error('Error fetching trending wallpapers:', error);
    }
}

// YENİ: Trend Wallpaper'ları Render Et
function renderTrendingWallpapers(photos) {
    if (!trendingContainer) return;

    trendingContainer.innerHTML = '';

    photos.forEach(photo => {
        const isFavorite = favorites.some(fav => fav.id === photo.id);

        const wallpaperCard = document.createElement('div');
        wallpaperCard.className = 'wallpaper-card';
        wallpaperCard.innerHTML = `
            <img src="${photo.urls.small}" alt="${photo.alt_description || 'Trend Wallpaper'}" class="wallpaper-img">
            <div class="wallpaper-info">
                <h3 class="wallpaper-title">${photo.alt_description || 'Trend Wallpaper'}</h3>
                <p class="wallpaper-author">
                    <i class="fas fa-user"></i> ${photo.user.name}
                </p>
                <div class="wallpaper-actions">
                    <button class="action-btn view-btn" data-id="${photo.id}">
                        <i class="fas fa-expand"></i> Görüntüle
                    </button>
                    <button class="action-btn favorite ${isFavorite ? 'active' : ''}" data-id="${photo.id}">
                        <i class="fas fa-heart"></i> ${isFavorite ? 'Favori' : 'Ekle'}
                    </button>
                </div>
            </div>
        `;

        trendingContainer.appendChild(wallpaperCard);
    });

    // Trendler için event listener'ları ekle
    addTrendingEventListeners(photos);
}

// YENİ: Trendler için Event Listener'lar
function addTrendingEventListeners(photos) {
    document.querySelectorAll('#trendingContainer .view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = photos.find(p => p.id === photoId);
            currentPhoto = photo;
            openModal(photo);
        });
    });

    document.querySelectorAll('#trendingContainer .favorite').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = photos.find(p => p.id === photoId);
            toggleFavorite(photo, e.currentTarget);
        });
    });
}

// YENİ: Hero Search Functionality
function setupHeroSearch() {
    if (!heroSearchBtn || !heroSearchInput) return;

    heroSearchBtn.addEventListener('click', () => {
        const query = heroSearchInput.value.trim();
        if (query) {
            currentQuery = query;
            currentCategory = '';
            if (searchInput) searchInput.value = query;
            if (wallpapersContainer) wallpapersContainer.innerHTML = '';
            currentPage = 1;
            loadWallpapers(query);
            // Scroll to results
            const discoverSection = document.getElementById('discoverSection');
            if (discoverSection) {
                discoverSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });

    heroSearchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            heroSearchBtn.click();
        }
    });
}

// YENİ: Footer Event Listeners
function setupFooterEventListeners() {
    // Kategori linkleri
    document.querySelectorAll('[data-category]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const category = e.target.dataset.category;
            const seoCategory = seoCategories.find(cat => cat.value === category);
            if (seoCategory) {
                currentQuery = seoCategory.value;
                currentCategory = '';
                if (searchInput) searchInput.value = seoCategory.name;
                if (wallpapersContainer) wallpapersContainer.innerHTML = '';
                currentPage = 1;
                loadWallpapers(seoCategory.value);
                showToast(`${seoCategory.name} kategorisi yükleniyor...`);

                // Scroll to results
                const discoverSection = document.getElementById('discoverSection');
                if (discoverSection) {
                    discoverSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // Cihaz linkleri
    document.querySelectorAll('[data-device]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const device = e.target.dataset.device;
            const deviceCategory = deviceCategoriesList.find(dev =>
                dev.value.includes(device)
            );
            if (deviceCategory) {
                currentQuery = deviceCategory.value;
                currentCategory = '';
                if (searchInput) searchInput.value = deviceCategory.name;
                if (wallpapersContainer) wallpapersContainer.innerHTML = '';
                currentPage = 1;
                loadWallpapers(deviceCategory.value);
                showToast(`${deviceCategory.name} için wallpaper'lar yükleniyor...`);

                // Scroll to results
                const discoverSection = document.getElementById('discoverSection');
                if (discoverSection) {
                    discoverSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}

// Render categories
function renderCategories() {
    if (!categoriesContainer) return;

    categories.forEach(category => {
        const categoryElement = document.createElement('div');
        categoryElement.className = 'category';
        categoryElement.textContent = category.name;
        categoryElement.dataset.value = category.value;

        categoryElement.addEventListener('click', () => {
            document.querySelectorAll('.category').forEach(el => {
                el.classList.remove('active');
            });
            categoryElement.classList.add('active');
            currentCategory = category.value;
            currentQuery = '';
            if (searchInput) searchInput.value = '';
            if (wallpapersContainer) wallpapersContainer.innerHTML = '';
            currentPage = 1;
            loadWallpapers(category.value);
        });

        categoriesContainer.appendChild(categoryElement);
    });
}

// Load wallpapers from Unsplash API
async function loadWallpapers(query = 'popular', page = 1) {
    if (isLoading) return;

    isLoading = true;
    if (loadingElement) loadingElement.style.display = 'block';

    try {
        let url;
        if (query === 'popular') {
            url = `${UNSPLASH_API_URL}/photos?page=${page}&per_page=20&order_by=popular&client_id=${UNSPLASH_ACCESS_KEY}`;
        } else {
            url = `${UNSPLASH_API_URL}/search/photos?page=${page}&per_page=20&query=${query}&client_id=${UNSPLASH_ACCESS_KEY}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        const photos = query === 'popular' ? data : data.results;

        if (photos.length === 0) {
            showEmptyState('Sonuç bulunamadı', 'Lütfen farklı bir anahtar kelime deneyin.');
        } else {
            renderWallpapers(photos);
        }

        setupInfiniteScroll();

    } catch (error) {
        console.error('Error fetching wallpapers:', error);
        showEmptyState('Bir hata oluştu', 'Duvar kağıtları yüklenirken bir sorun oluştu. Lütfen daha sonra tekrar deneyin.');
    } finally {
        isLoading = false;
        if (loadingElement) loadingElement.style.display = 'none';
    }
}

// Render wallpapers to the DOM
function renderWallpapers(photos) {
    if (!wallpapersContainer) return;

    if (currentPage === 1) {
        wallpapersContainer.innerHTML = '';
    }

    photos.forEach(photo => {
        const isFavorite = favorites.some(fav => fav.id === photo.id);

        const wallpaperCard = document.createElement('div');
        wallpaperCard.className = 'wallpaper-card';
        wallpaperCard.innerHTML = `
            <img src="${photo.urls.small}" alt="${photo.alt_description || 'Wallpaper'}" class="wallpaper-img">
            <div class="wallpaper-info">
                <h3 class="wallpaper-title">${photo.alt_description || 'Duvar Kağıdı'}</h3>
                <p class="wallpaper-author">
                    <i class="fas fa-user"></i> ${photo.user.name}
                </p>
                <div class="wallpaper-actions">
                    <button class="action-btn view-btn" data-id="${photo.id}">
                        <i class="fas fa-expand"></i> Görüntüle
                    </button>
                    <button class="action-btn download-btn" data-id="${photo.id}">
                        <i class="fas fa-download"></i> İndir
                    </button>
                    <button class="action-btn favorite ${isFavorite ? 'active' : ''}" data-id="${photo.id}">
                        <i class="fas fa-heart"></i> ${isFavorite ? 'Favori' : 'Favori Ekle'}
                    </button>
                </div>
            </div>
        `;

        wallpapersContainer.appendChild(wallpaperCard);
    });

    // Add event listeners to the new buttons
    addWallpaperEventListeners(photos);
}

// Add event listeners to wallpaper cards
function addWallpaperEventListeners(photos) {
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = photos.find(p => p.id === photoId);
            currentPhoto = photo;
            openModal(photo);
        });
    });

    document.querySelectorAll('.download-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = photos.find(p => p.id === photoId);
            downloadWallpaper(photo);
        });
    });

    document.querySelectorAll('.favorite').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = photos.find(p => p.id === photoId);
            toggleFavorite(photo, e.currentTarget);
        });
    });
}

// YENİ: Gelişmiş İndirme Fonksiyonu
function downloadWallpaper(photo) {
    if (!photo) {
        showToast('İndirme hatası: Fotoğraf bulunamadı', true);
        return;
    }

    let downloadUrl;
    let resolutionText = '';

    switch (selectedResolution) {
        case 'small':
            downloadUrl = photo.urls.small;
            resolutionText = 'Küçük (640x960)';
            break;
        case 'medium':
            downloadUrl = photo.urls.regular;
            resolutionText = 'Orta (1080x1920)';
            break;
        case 'large':
            downloadUrl = photo.urls.full;
            resolutionText = 'Büyük (1920x2880)';
            break;
        case 'original':
            downloadUrl = photo.urls.raw;
            resolutionText = 'Orijinal';
            break;
        default:
            downloadUrl = photo.urls.regular;
            resolutionText = 'Orta (1080x1920)';
    }

    // Gelişmiş indirme işlemi
    forceDownload(downloadUrl, `duvar-kagidi-${photo.id}-${selectedResolution}.jpg`);

    // İstatistikleri güncelle
    updateDownloadCount();
    showToast(`${resolutionText} çözünürlükte indiriliyor...`);
}

// YENİ: Zorunlu İndirme Fonksiyonu
function forceDownload(url, filename) {
    try {
        // Fetch API ile resmi blob olarak al
        fetch(url)
            .then(response => response.blob())
            .then(blob => {
                // Blob URL oluştur
                const blobUrl = window.URL.createObjectURL(blob);

                // İndirme linki oluştur
                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = filename;
                link.style.display = 'none';

                // Document'e ekle ve tıkla
                document.body.appendChild(link);
                link.click();

                // Temizlik
                document.body.removeChild(link);
                window.URL.revokeObjectURL(blobUrl);

                showToast('İndirme tamamlandı!');
            })
            .catch(error => {
                console.error('İndirme hatası:', error);
                // Fallback: Doğrudan link ile indirme
                directDownload(url, filename);
            });
    } catch (error) {
        console.error('İndirme hatası:', error);
        directDownload(url, filename);
    }
}

// YENİ: Doğrudan İndirme (Fallback)
function directDownload(url, filename) {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.target = '_blank';
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('İndirme başlatıldı!');
}

// Benzer etiketleri analiz et ve öner
function analyzeAndSuggestTags(photo) {
    const tags = [];

    // Fotoğrafın açıklamasına göre analiz et
    const description = (photo.alt_description || '').toLowerCase();
    const userTags = photo.tags || [];

    // Renk analizi
    if (description.includes('gece') || description.includes('night')) {
        tags.push('Gece', 'Karanlık', 'Işıklar');
    }
    if (description.includes('gündüz') || description.includes('day')) {
        tags.push('Gündüz', 'Aydınlık', 'Güneş');
    }

    // Mekan analizi
    if (description.includes('doğa') || description.includes('nature')) {
        tags.push('Doğa', 'Açık Hava', 'Manzara');
    }
    if (description.includes('şehir') || description.includes('city')) {
        tags.push('Şehir', 'Urban', 'Bina');
    }
    if (description.includes('bina') || description.includes('building')) {
        tags.push('Mimari', 'Bina', 'Yapı');
    }

    // Stil analizi
    if (description.includes('soyut') || description.includes('abstract')) {
        tags.push('Soyut', 'Sanat', 'Modern');
    }
    if (description.includes('renkli') || description.includes('colorful')) {
        tags.push('Renkli', 'Canlı', 'Parlak');
    }

    // Kullanıcı etiketlerini ekle
    userTags.forEach(tag => {
        if (tag.title) {
            tags.push(tag.title);
        }
    });

    // Kategoriye göre genel etiketler ekle
    if (currentCategory && tagDatabase[currentCategory]) {
        tags.push(...tagDatabase[currentCategory]);
    }

    // Benzersiz etiketler döndür
    return [...new Set(tags)].slice(0, 8); // Maksimum 8 etiket
}

// Benzer etiketleri render et
function renderSimilarTags(tags) {
    if (!similarTagsContainer) return;

    similarTagsContainer.innerHTML = '';

    if (tags.length === 0) {
        if (similarSection) similarSection.style.display = 'none';
        return;
    }

    if (similarSection) similarSection.style.display = 'block';

    tags.forEach(tag => {
        const tagElement = document.createElement('div');
        tagElement.className = 'similar-tag';
        tagElement.textContent = tag;
        tagElement.addEventListener('click', () => {
            searchByTag(tag);
        });

        similarTagsContainer.appendChild(tagElement);
    });
}

// Etikete göre ara
function searchByTag(tag) {
    currentQuery = tag;
    currentCategory = '';
    if (searchInput) searchInput.value = tag;
    if (wallpapersContainer) wallpapersContainer.innerHTML = '';
    currentPage = 1;

    // Kategorilerden aktif olanı kaldır
    document.querySelectorAll('.category').forEach(el => {
        el.classList.remove('active');
    });

    loadWallpapers(tag);
    showToast(`"${tag}" etiketiyle aranıyor...`);
}

// Open modal with image details
function openModal(photo) {
    if (!imageModal || !modalImage || !modalTitle || !modalAuthor) return;

    const isFavorite = favorites.some(fav => fav.id === photo.id);

    modalImage.src = photo.urls.regular;
    modalTitle.textContent = photo.alt_description || 'Duvar Kağıdı';
    modalAuthor.textContent = photo.user.name;

    // Update favorite button state
    if (modalFavoriteBtn) {
        modalFavoriteBtn.innerHTML = isFavorite ?
            '<i class="fas fa-heart"></i> Favorilerden Çıkar' :
            '<i class="fas fa-heart"></i> Favorilere Ekle';
        modalFavoriteBtn.classList.toggle('active', isFavorite);
    }

    // Benzer etiketleri göster
    const similarTags = analyzeAndSuggestTags(photo);
    renderSimilarTags(similarTags);

    // Set up modal button actions
    if (setWallpaperBtn) {
        setWallpaperBtn.onclick = () => setAsWallpaper(photo);
    }
    if (downloadBtn) {
        downloadBtn.onclick = () => downloadWallpaper(photo);
    }
    if (modalFavoriteBtn) {
        modalFavoriteBtn.onclick = () => {
            toggleFavorite(photo, modalFavoriteBtn);
            if (modalFavoriteBtn) {
                modalFavoriteBtn.innerHTML = favorites.some(fav => fav.id === photo.id) ?
                    '<i class="fas fa-heart"></i> Favorilerden Çıkar' :
                    '<i class="fas fa-heart"></i> Favorilere Ekle';
                modalFavoriteBtn.classList.toggle('active', favorites.some(fav => fav.id === photo.id));
            }
        };
    }

    imageModal.style.display = 'flex';
}

// Show empty state
function showEmptyState(title, message) {
    if (!wallpapersContainer) return;

    wallpapersContainer.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
            <i class="fas fa-image"></i>
            <h3>${title}</h3>
            <p>${message}</p>
        </div>
    `;
}

// Load favorites
function loadFavorites() {
    if (!wallpapersContainer) return;

    wallpapersContainer.innerHTML = '';

    if (favorites.length === 0) {
        showEmptyState('Henüz favori duvar kağıdınız yok', 'Keşfet sekmesinden beğendiğiniz duvar kağıtlarını favorilere ekleyin!');
        return;
    }

    const searchTerm = favoritesSearch ? favoritesSearch.value.toLowerCase() : '';
    const filteredFavorites = favorites.filter(fav =>
        (fav.alt_description && fav.alt_description.toLowerCase().includes(searchTerm)) ||
        fav.user.name.toLowerCase().includes(searchTerm)
    );

    if (filteredFavorites.length === 0) {
        showEmptyState('Arama sonucu bulunamadı', 'Farklı bir anahtar kelime deneyin.');
        return;
    }

    renderFavorites(filteredFavorites);
}

// Render favorites to the DOM
function renderFavorites(favoritesList) {
    if (!wallpapersContainer) return;

    favoritesList.forEach(photo => {
        const wallpaperCard = document.createElement('div');
        wallpaperCard.className = 'wallpaper-card';
        wallpaperCard.innerHTML = `
            <img src="${photo.urls.small}" alt="${photo.alt_description || 'Wallpaper'}" class="wallpaper-img">
            <div class="wallpaper-info">
                <h3 class="wallpaper-title">${photo.alt_description || 'Duvar Kağıdı'}</h3>
                <p class="wallpaper-author">
                    <i class="fas fa-user"></i> ${photo.user.name}
                </p>
                <div class="wallpaper-actions">
                    <button class="action-btn view-btn" data-id="${photo.id}">
                        <i class="fas fa-expand"></i> Görüntüle
                    </button>
                    <button class="action-btn download-btn" data-id="${photo.id}">
                        <i class="fas fa-download"></i> İndir
                    </button>
                    <button class="action-btn favorite active" data-id="${photo.id}">
                        <i class="fas fa-heart"></i> Favoriden Çıkar
                    </button>
                </div>
            </div>
        `;

        wallpapersContainer.appendChild(wallpaperCard);
    });

    // Add event listeners
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = favorites.find(p => p.id === photoId);
            currentPhoto = photo;
            openModal(photo);
        });
    });

    document.querySelectorAll('.download-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = favorites.find(p => p.id === photoId);
            downloadWallpaper(photo);
        });
    });

    document.querySelectorAll('.favorite').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = favorites.find(p => p.id === photoId);
            toggleFavorite(photo, e.currentTarget);
            if (currentTab === 'favorites') {
                loadFavorites();
            }
        });
    });
}

// Set up infinite scroll
function setupInfiniteScroll() {
    window.addEventListener('scroll', () => {
        if (currentTab === 'discover' && window.innerHeight + window.scrollY >= document.body.offsetHeight - 1000 && !isLoading) {
            currentPage++;
            if (currentQuery) {
                loadWallpapers(currentQuery, currentPage);
            } else if (currentCategory) {
                loadWallpapers(currentCategory, currentPage);
            } else {
                loadWallpapers('popular', currentPage);
            }
        }
    });
}

// Toggle favorite status
function toggleFavorite(photo, button) {
    const index = favorites.findIndex(fav => fav.id === photo.id);

    if (index === -1) {
        favorites.push({
            id: photo.id,
            urls: photo.urls,
            alt_description: photo.alt_description,
            user: photo.user,
            tags: photo.tags
        });
        showToast('Favorilere eklendi');
    } else {
        favorites.splice(index, 1);
        showToast('Favorilerden çıkarıldı');
    }

    localStorage.setItem('wallpaperFavorites', JSON.stringify(favorites));
    updateFavoritesCount();

    if (button) {
        button.classList.toggle('active');
        button.innerHTML = favorites.some(fav => fav.id === photo.id) ?
            '<i class="fas fa-heart"></i> Favoriden Çıkar' :
            '<i class="fas fa-heart"></i> Favori Ekle';
    }
}

// Set image as wallpaper (simulated)
function setAsWallpaper(photo) {
    showToast('Duvar kağıdı olarak ayarlandı!');
}

// Update download statistics
function updateDownloadCount() {
    const today = new Date().toDateString();

    if (downloads.date !== today) {
        downloads.today = 0;
        downloads.date = today;
    }

    downloads.total++;
    downloads.today++;

    localStorage.setItem('wallpaperDownloads', JSON.stringify(downloads));
    updateDownloadStats();
}

// Update download stats display
function updateDownloadStats() {
    if (totalDownloadsElement) totalDownloadsElement.textContent = downloads.total;
    if (todayDownloadsElement) todayDownloadsElement.textContent = downloads.today;
}

// Update favorites count
function updateFavoritesCount() {
    if (favoritesCountElement) favoritesCountElement.textContent = favorites.length;
}

// Clear all favorites
function clearFavorites() {
    if (favorites.length === 0) {
        showToast('Favori listeniz zaten boş', true);
        return;
    }

    if (confirm('Tüm favorilerinizi temizlemek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
        favorites = [];
        localStorage.setItem('wallpaperFavorites', JSON.stringify(favorites));
        updateFavoritesCount();
        loadFavorites();
        showToast('Tüm favoriler temizlendi');
    }
}

// Show toast notification
function showToast(message, isError = false) {
    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.className = 'toast' + (isError ? ' error' : '');
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Switch tabs
function switchTab(tabName) {
    currentTab = tabName;

    tabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    if (discoverSection) discoverSection.style.display = tabName === 'discover' ? 'block' : 'none';
    if (favoritesSection) favoritesSection.style.display = tabName === 'favorites' ? 'block' : 'none';
    if (trendingSection) trendingSection.style.display = tabName === 'trending' ? 'block' : 'none';

    if (tabName === 'discover') {
        if (wallpapersContainer && wallpapersContainer.children.length === 0) {
            loadWallpapers('popular');
        }
    } else if (tabName === 'trending') {
        loadTrendingTabWallpapers();
    } else {
        loadFavorites();
    }
}

// YENİ: Trendler Sekmesi için Wallpaper Yükleme
async function loadTrendingTabWallpapers() {
    if (!trendingWallpapersContainer) return;

    try {
        const url = `${UNSPLASH_API_URL}/photos?page=1&per_page=20&order_by=popular&client_id=${UNSPLASH_ACCESS_KEY}`;
        const response = await fetch(url);
        const photos = await response.json();

        renderTrendingTabWallpapers(photos);
    } catch (error) {
        console.error('Error fetching trending tab wallpapers:', error);
        showEmptyState('Bir hata oluştu', 'Trend wallpaper\'lar yüklenirken bir sorun oluştu.');
    }
}

// YENİ: Trendler Sekmesi için Render
function renderTrendingTabWallpapers(photos) {
    if (!trendingWallpapersContainer) return;

    trendingWallpapersContainer.innerHTML = '';

    photos.forEach(photo => {
        const isFavorite = favorites.some(fav => fav.id === photo.id);

        const wallpaperCard = document.createElement('div');
        wallpaperCard.className = 'wallpaper-card';
        wallpaperCard.innerHTML = `
            <img src="${photo.urls.small}" alt="${photo.alt_description || 'Trend Wallpaper'}" class="wallpaper-img">
            <div class="wallpaper-info">
                <h3 class="wallpaper-title">${photo.alt_description || 'Trend Wallpaper'}</h3>
                <p class="wallpaper-author">
                    <i class="fas fa-user"></i> ${photo.user.name}
                </p>
                <div class="wallpaper-actions">
                    <button class="action-btn view-btn" data-id="${photo.id}">
                        <i class="fas fa-expand"></i> Görüntüle
                    </button>
                    <button class="action-btn download-btn" data-id="${photo.id}">
                        <i class="fas fa-download"></i> İndir
                    </button>
                    <button class="action-btn favorite ${isFavorite ? 'active' : ''}" data-id="${photo.id}">
                        <i class="fas fa-heart"></i> ${isFavorite ? 'Favori' : 'Favori Ekle'}
                    </button>
                </div>
            </div>
        `;

        trendingWallpapersContainer.appendChild(wallpaperCard);
    });

    // Event listener'ları ekle
    addTrendingTabEventListeners(photos);
}

// YENİ: Trendler Sekmesi Event Listener'ları
function addTrendingTabEventListeners(photos) {
    document.querySelectorAll('#trendingWallpapersContainer .view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = photos.find(p => p.id === photoId);
            currentPhoto = photo;
            openModal(photo);
        });
    });

    document.querySelectorAll('#trendingWallpapersContainer .download-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = photos.find(p => p.id === photoId);
            downloadWallpaper(photo);
        });
    });

    document.querySelectorAll('#trendingWallpapersContainer .favorite').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const photoId = e.currentTarget.dataset.id;
            const photo = photos.find(p => p.id === photoId);
            toggleFavorite(photo, e.currentTarget);
        });
    });
}

// Set up event listeners
function setupEventListeners() {
    // Hero search
    setupHeroSearch();

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            switchTab(tab.dataset.tab);
        });
    });

    // Search functionality
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const query = searchInput.value.trim();
            if (query) {
                currentQuery = query;
                currentCategory = '';
                document.querySelectorAll('.category').forEach(el => {
                    el.classList.remove('active');
                });
                if (wallpapersContainer) wallpapersContainer.innerHTML = '';
                currentPage = 1;
                loadWallpapers(query);
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchBtn.click();
            }
        });
    }

    // Favorites search
    if (favoritesSearch) {
        favoritesSearch.addEventListener('input', () => {
            if (currentTab === 'favorites') {
                loadFavorites();
            }
        });
    }

    // Clear favorites
    if (clearFavoritesBtn) {
        clearFavoritesBtn.addEventListener('click', clearFavorites);
    }

    // Modal close
    if (modalClose) {
        modalClose.addEventListener('click', () => {
            if (imageModal) imageModal.style.display = 'none';
        });
    }

    // Close modal when clicking outside the content
    if (imageModal) {
        imageModal.addEventListener('click', (e) => {
            if (e.target === imageModal) {
                imageModal.style.display = 'none';
            }
        });
    }

    // Resolution selection
    if (resolutionOptions) {
        resolutionOptions.addEventListener('click', (e) => {
            if (e.target.classList.contains('resolution-btn')) {
                document.querySelectorAll('.resolution-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.target.classList.add('active');
                selectedResolution = e.target.dataset.resolution;
            }
        });
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);