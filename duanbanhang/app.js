const adminUser = {
    email: 'admin@shop.com',
    password: 'admin123',
    role: 'admin',
    name: 'Quản lý'
};

const defaultCustomerUsers = [
    { email: 'user@shop.com', password: 'user123', role: 'customer', name: 'Khách hàng', phone: '0900000000' }
];

function getRegisteredUsers() {
    return JSON.parse(localStorage.getItem('registeredUsers') || '[]');
}

function saveRegisteredUsers(users) {
    localStorage.setItem('registeredUsers', JSON.stringify(users));
}

function getLockedCustomers() {
    return JSON.parse(localStorage.getItem('lockedCustomers') || '[]');
}

function saveLockedCustomers(list) {
    localStorage.setItem('lockedCustomers', JSON.stringify(list));
}

function isCustomerLocked(email) {
    return getLockedCustomers().includes(email);
}

function getAllUsers() {
    return [adminUser, ...defaultCustomerUsers, ...getRegisteredUsers()];
}

function findUser(email, password) {
    const user = getAllUsers().find(user => user.email === email && user.password === password);
    if (!user) return null;
    if (user.role === 'customer' && isCustomerLocked(user.email)) return null;
    return user;
}

function findUserByEmail(email) {
    return getAllUsers().find(user => user.email === email);
}

function getCustomerUsers() {
    return getAllUsers().filter(user => user.role === 'customer');
}

const PRODUCTS_KEY = 'shopProducts';
const CATEGORIES_KEY = 'shopCategories';
const REVIEWS_KEY = 'shopReviews';
const LOCKED_CUSTOMERS_KEY = 'lockedCustomers';

const DEFAULT_PRODUCTS = [
    { id: 1, name: 'Bánh tráng trộn', category: 'Bánh tráng', price: 25000, image: 'https://images.unsplash.com/photo-1604908177525-102fbf48cf51?auto=format&fit=crop&w=500&q=80', description: 'Bánh tráng trộn thơm ngon, cay vừa miệng.' },
    { id: 2, name: 'Combo gà rán', category: 'Đồ chiên', price: 89000, image: 'https://images.unsplash.com/photo-1602333738601-5c61ca32890b?auto=format&fit=crop&w=500&q=80', description: 'Gà rán giòn rụm, kèm nước sốt đặc biệt.' },
    { id: 3, name: 'Trà sữa matcha', category: 'Trà sữa', price: 45000, image: 'https://images.unsplash.com/photo-1562564055-71e051d42b8a?auto=format&fit=crop&w=500&q=80', description: 'Trà sữa mát lạnh, béo vị matcha.' },
    { id: 4, name: 'Snack khoai tây', category: 'Snack', price: 18000, image: 'https://images.unsplash.com/photo-1603071895878-cbc9a09ef8ea?auto=format&fit=crop&w=500&q=80', description: 'Khoai tây giòn tan, ăn liền tiện lợi.' },
    { id: 5, name: 'Combo tiết kiệm', category: 'Combo', price: 129000, image: 'https://images.unsplash.com/photo-1562967916-eb82221dfb24?auto=format&fit=crop&w=500&q=80', description: 'Combo gà rán + trà sữa + snack.' },
    { id: 6, name: 'Bánh tráng cuốn', category: 'Bánh tráng', price: 28000, image: 'https://images.unsplash.com/photo-1601924582975-3b9445f989d4?auto=format&fit=crop&w=500&q=80', description: 'Bánh tráng cuốn đầy đủ topping, thơm ngon.' },
    { id: 7, name: 'Combo 39k', category: 'Combo', price: 39000, image: 'https://images.unsplash.com/photo-1600185369128-19c06aec72f5?auto=format&fit=crop&w=500&q=80', description: 'Combo nhỏ 39k: snack + nước ngọt.' },
    { id: 8, name: 'Combo 59k', category: 'Combo', price: 59000, image: 'https://images.unsplash.com/photo-1589308078053-fc0e68cc6f88?auto=format&fit=crop&w=500&q=80', description: 'Combo 59k: bánh tráng + trà sữa + snack.' }
];

const DEFAULT_CATEGORIES = ['Bánh tráng', 'Đồ chiên', 'Trà sữa', 'Snack', 'Combo'];
const DEFAULT_REVIEWS = [
    { id: 1, productId: 1, reviewer: 'Minh', rating: 5, comment: 'Bánh tráng rất ngon và vừa miệng.', status: 'Chưa duyệt' },
    { id: 2, productId: 3, reviewer: 'Hương', rating: 4, comment: 'Trà sữa thơm, chỉ hơi ngọt.', status: 'Chưa duyệt' }
];

let products = loadProducts();
let reviews = loadReviews();
let cart = [];
let currentCategory = 'Hot';
const CART_KEY = 'shoppingCart';
loadCart();
const ORDERS_KEY = 'shopOrders';
const LAST_ORDER_KEY = 'lastOrderId';

function loadProducts() {
    const stored = localStorage.getItem(PRODUCTS_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
}

function saveProducts() {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function loadCategories() {
    const stored = localStorage.getItem(CATEGORIES_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    return [...DEFAULT_CATEGORIES];
}

function saveCategories(categories) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

function getCategories() {
    const storedCategories = loadCategories();
    const productCategories = products.map(item => item.category);
    return ['Tất cả', ...new Set([...storedCategories, ...productCategories])];
}

function addCategory(category) {
    if (!category) return;
    const categories = loadCategories();
    if (categories.includes(category)) return;
    categories.push(category);
    saveCategories(categories);
    renderCategoryManagement();
    renderProductManagement();
}

function loadReviews() {
    const stored = localStorage.getItem(REVIEWS_KEY);
    if (stored) {
        return JSON.parse(stored);
    }
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(DEFAULT_REVIEWS));
    return [...DEFAULT_REVIEWS];
}

function saveReviews() {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

function updateReviewStatus(id, status) {
    const review = reviews.find(item => item.id === id);
    if (!review) return;
    review.status = status;
    saveReviews();
    renderReviewModeration();
}

function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function loadCart() {
    const stored = localStorage.getItem(CART_KEY);
    cart = stored ? JSON.parse(stored) : [];
}

function clearCart() {
    cart = [];
    saveCart();
    updateCartCount();
}

function getOrders() {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
}

function getDeliveredOrders() {
    return getOrders().filter(order => order.status === 'Hoàn thành');
}

function getDailyRevenue(days = 7) {
    const orders = getDeliveredOrders();
    const today = new Date();
    return Array.from({ length: days }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() - (days - 1 - index));
        const key = date.toISOString().slice(0, 10);
        const total = orders
            .filter(order => order.createdAt.slice(0, 10) === key)
            .reduce((sum, order) => sum + order.total, 0);
        return {
            label: date.toLocaleDateString('vi-VN', { weekday: 'short' }),
            total
        };
    });
}

function saveOrders(orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function getNextOrderId() {
    const orders = getOrders();
    return `#DH${String(orders.length + 1).padStart(3, '0')}`;
}

function addOrder(order) {
    const orders = getOrders();
    orders.push(order);
    saveOrders(orders);
    localStorage.setItem(LAST_ORDER_KEY, order.id);
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
}

function setCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
}

function clearCurrentUser() {
    localStorage.removeItem('currentUser');
}

function redirectToLogin() {
    window.location.href = 'login.html';
}

function redirectToDashboard(user) {
    if (user.role === 'admin') {
        window.location.href = 'admin.html';
    } else {
        window.location.href = 'index.html';
    }
}

function initLoginSelectionPage() {
    const user = getCurrentUser();
    if (user) {
        redirectToDashboard(user);
    }
}

function initAdminLoginPage() {
    const user = getCurrentUser();
    if (user) {
        redirectToDashboard(user);
        return;
    }

    const loginForm = document.getElementById('adminLoginForm');
    const loginError = document.getElementById('loginError');
    if (!loginForm) return;

    loginForm.addEventListener('submit', event => {
        event.preventDefault();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value.trim();

        const userData = findUser(email, password);
        if (!userData || userData.role !== 'admin') {
            loginError.innerText = 'Email hoặc mật khẩu không đúng, hoặc không phải tài khoản quản lý.';
            return;
        }

        setCurrentUser({ email: userData.email, role: userData.role, name: userData.name });
        redirectToDashboard(userData);
    });
}

function initCustomerLoginPage() {
    const user = getCurrentUser();
    if (user) {
        redirectToDashboard(user);
        return;
    }

    const loginForm = document.getElementById('customerLoginForm');
    const loginError = document.getElementById('loginError');
    if (!loginForm) return;

    loginForm.addEventListener('submit', event => {
        event.preventDefault();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value.trim();

        const userData = findUser(email, password);
        if (!userData || userData.role !== 'customer') {
            loginError.innerText = 'Email hoặc mật khẩu không đúng, hoặc không phải tài khoản khách hàng.';
            return;
        }

        setCurrentUser({ email: userData.email, role: userData.role, name: userData.name });
        redirectToDashboard(userData);
    });
}

function initRegisterPage() {
    const user = getCurrentUser();
    if (user) {
        redirectToDashboard(user);
        return;
    }

    const registerForm = document.getElementById('registerForm');
    const registerError = document.getElementById('registerError');
    const registerSuccess = document.getElementById('registerSuccess');
    if (!registerForm) return;

    registerForm.addEventListener('submit', event => {
        event.preventDefault();
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const phone = document.getElementById('phone').value.trim();
        const password = document.getElementById('password').value.trim();
        const confirmPassword = document.getElementById('confirmPassword').value.trim();

        registerError.innerText = '';
        registerSuccess.innerText = '';

        if (!name || !email || !phone || !password || !confirmPassword) {
            registerError.innerText = 'Vui lòng điền đủ thông tin.';
            return;
        }
        if (password !== confirmPassword) {
            registerError.innerText = 'Mật khẩu xác nhận không khớp.';
            return;
        }
        if (findUserByEmail(email)) {
            registerError.innerText = 'Email này đã tồn tại. Vui lòng dùng email khác.';
            return;
        }

        const newUsers = getRegisteredUsers();
        newUsers.push({ email, password, role: 'customer', name, phone });
        saveRegisteredUsers(newUsers);

        registerSuccess.innerText = 'Đăng ký thành công! Chuyển sang trang đăng nhập...';
        setTimeout(() => {
            window.location.href = 'customer-login.html';
        }, 1200);
    });
}

function initCustomerPage() {
    const user = getCurrentUser();
    const greeting = document.getElementById('userGreeting');
    if (greeting) {
        greeting.innerText = user ? `Xin chào, ${user.name}` : 'Xin chào, khách';
    }

    initHeader();
    initUserSidebar();
    renderCategoryButtons();
    filterCategory(currentCategory);
    renderComboSection();
    updateCartCount();
}

function initUserSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('menuToggle');
    const closeBtn = document.getElementById('sidebarClose');

    if (toggle && sidebar) {
        toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    }
    if (closeBtn && sidebar) {
        closeBtn.addEventListener('click', () => sidebar.classList.remove('open'));
    }
    document.addEventListener('click', event => {
        if (!sidebar || !sidebar.classList.contains('open')) return;
        if (event.target.closest('#sidebar') || event.target.closest('#menuToggle')) return;
        sidebar.classList.remove('open');
    });
}


function initHeader() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', searchProducts);
    }

    const cartButtons = document.querySelectorAll('.cart-info');
    cartButtons.forEach(btn => btn.addEventListener('click', openCart));
    updateCartCount();
    renderCart();
}

function goToProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

function renderComboSection() {
    const comboContainer = document.getElementById('comboSection');
    if (!comboContainer) return;

    const combos = products.filter(item => item.category === 'Combo').slice(0, 4);
    if (combos.length === 0) {
        comboContainer.innerHTML = '<p class="empty-cart">Chưa có combo nào.</p>';
        return;
    }

    comboContainer.innerHTML = combos.map(item => `
        <div class="combo-card">
            <img src="${item.image}" alt="${item.name}">
            <div class="combo-info">
                <strong>${item.name}</strong>
                <span>${formatPrice(item.price)}</span>
                <p>${item.description}</p>
                <div class="combo-actions">
                    <button class="primary-button" onclick="addToCart(${item.id})">Thêm vào giỏ</button>
                    <button class="secondary-button" onclick="goToProduct(${item.id})">Xem</button>
                </div>
            </div>
        </div>
    `).join('');
}


function initProductPage() {
    const user = getCurrentUser();
    if (!user) {
        redirectToLogin();
        return;
    }
    if (user.role !== 'customer') {
        redirectToDashboard(user);
        return;
    }
    initHeader();
    renderProductDetail();
}

function renderProductDetail() {
    const detail = document.getElementById('productDetail');
    if (!detail) return;

    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'), 10);
    const product = products.find(item => item.id === id);
    if (!product) {
        detail.innerHTML = '<p class="empty-cart">Sản phẩm không tồn tại.</p>';
        return;
    }

    detail.innerHTML = `
        <div class="product-detail-grid">
            <div class="product-detail-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-detail-info">
                <span class="product-category">${product.category}</span>
                <h1>${product.name}</h1>
                <p class="product-detail-price">${formatPrice(product.price)}</p>
                <p class="product-detail-description">${product.description}</p>
                <div class="product-detail-actions">
                    <button class="primary-button" onclick="addToCart(${product.id})">Thêm vào giỏ</button>
                    <button class="secondary-button" onclick="goToCheckout()">Thanh toán</button>
                </div>
            </div>
        </div>
        <div class="product-suggestion-header">
            <h3>Gợi ý cùng loại</h3>
            <p>Những món bạn có thể đặt thêm cùng sản phẩm này.</p>
        </div>
        <div class="suggestions-grid" id="suggestedProducts"></div>
    `;

    renderProductSuggestions(product);
}

function renderProductSuggestions(currentProduct) {
    const list = document.getElementById('suggestedProducts');
    if (!list) return;

    const suggestions = products
        .filter(item => item.id !== currentProduct.id && (item.category === currentProduct.category || item.category === 'Combo'))
        .slice(0, 4);

    if (suggestions.length === 0) {
        list.innerHTML = '<p class="empty-cart">Chưa có gợi ý mua kèm.</p>';
        return;
    }

    list.innerHTML = suggestions.map(item => `
        <div class="product suggestion-card">
            <img src="${item.image}" alt="${item.name}" onclick="goToProduct(${item.id})">
            <div class="product-body">
                <h4>${item.name}</h4>
                <p>${formatPrice(item.price)}</p>
                <button class="secondary-button" onclick="addToCart(${item.id})">Thêm</button>
            </div>
        </div>
    `).join('');
}

function initAccountPage() {
    const user = getCurrentUser();
    if (!user) {
        redirectToLogin();
        return;
    }
    if (user.role !== 'customer') {
        redirectToDashboard(user);
        return;
    }
    initHeader();
    const accountName = document.getElementById('accountName');
    const accountEmail = document.getElementById('accountEmail');
    const accountPhone = document.getElementById('accountPhone');
    const accountAddress = document.getElementById('accountAddress');
    if (accountName) accountName.innerText = user.name || 'Khách hàng';
    if (accountEmail) accountEmail.innerText = user.email;
    if (accountPhone) accountPhone.innerText = user.phone || 'Chưa có';
    if (accountAddress) accountAddress.innerText = user.address || 'Nhập thêm khi thanh toán';
    renderAccountOrders();
}

function renderAccountOrders() {
    const ordersContainer = document.getElementById('accountOrders');
    const user = getCurrentUser();
    if (!ordersContainer || !user) return;

    const orders = getOrders().filter(order => order.customerEmail === user.email);
    if (orders.length === 0) {
        ordersContainer.innerHTML = '<p class="empty-cart">Bạn chưa có đơn hàng nào.</p>';
        return;
    }

    ordersContainer.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-card-header">
                <strong>${order.id}</strong>
                <span class="status-chip ${getStatusClass(order.status)}">${order.status}</span>
            </div>
            <div class="order-card-body">
                <p><strong>Tổng:</strong> ${formatPrice(order.total)}</p>
                <p><strong>Ngày:</strong> ${new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                <p><strong>Thanh toán:</strong> ${order.paymentMethod}</p>
            </div>
        </div>
    `).join('');
}

function initTrackingPage() {
    const user = getCurrentUser();
    if (!user) {
        redirectToLogin();
        return;
    }
    if (user.role !== 'customer') {
        redirectToDashboard(user);
        return;
    }
    initHeader();
    renderTrackingOrders('all');
}

function renderTrackingOrders(status = 'all') {
    const list = document.getElementById('trackingOrders');
    const user = getCurrentUser();
    if (!list || !user) return;

    let orders = getOrders().filter(order => order.customerEmail === user.email);
    if (status !== 'all') {
        orders = orders.filter(order => order.status === status);
    }
    if (orders.length === 0) {
        list.innerHTML = '<p class="empty-cart">Không có đơn hàng trong mục này.</p>';
        return;
    }

    list.innerHTML = orders.map(order => `
        <div class="tracking-card">
            <div class="tracking-card-header">
                <strong>${order.id}</strong>
                <span class="status-chip ${getStatusClass(order.status)}">${order.status}</span>
            </div>
            <div class="tracking-card-body">
                <p><strong>Đơn:</strong> ${formatPrice(order.total)} · <strong>Thanh toán:</strong> ${order.paymentMethod}</p>
                <p><strong>Giao đến:</strong> ${order.address}, ${order.ward}, ${order.district}</p>
                <p><strong>Ngày đặt:</strong> ${new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
            </div>
        </div>
    `).join('');
}

function filterTracking(status, button) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    if (button) button.classList.add('active');
    renderTrackingOrders(status);
}

function initAdminPage() {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
        redirectToLogin();
        return;
    }

    const initialPage = document.querySelector('.sidebar-item.active')?.dataset.page || 'dashboard';
    setActivePage(initialPage);
    renderAdminDashboard();
    renderProductsTable();
    renderOrdersTable();
    renderCustomersTable();
    renderStatisticsPage();

    const sidebarButtons = document.querySelectorAll('.sidebar-item');
    sidebarButtons.forEach(button => {
        button.addEventListener('click', () => {
            const page = button.dataset.page;
            setActivePage(page);
        });
    });

    const toggleBtn = document.getElementById('toggleSidebar');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleSidebar);
    }

    const profileToggle = document.getElementById('profileToggle');
    if (profileToggle) {
        profileToggle.addEventListener('click', event => {
            event.stopPropagation();
            toggleProfileMenu();
        });
    }

    document.addEventListener('click', event => {
        if (!event.target.closest('#profileBlock')) {
            closeProfileMenu();
        }
    });

    const adminSearch = document.getElementById('adminSearch');
    if (adminSearch) {
        adminSearch.addEventListener('input', handleAdminSearch);
    }

    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', handleProductFormSubmit);
    }

    const imageFileInput = document.getElementById('productImageFile');
    if (imageFileInput) {
        imageFileInput.addEventListener('change', handleProductImageFileChange);
    }

    const imageUrlInput = document.getElementById('productImage');
    if (imageUrlInput) {
        imageUrlInput.addEventListener('input', () => setProductImagePreview(imageUrlInput.value.trim()));
    }

    ['orderStatusFilter', 'orderPaymentFilter', 'orderDateFrom', 'orderDateTo', 'orderSort'].forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', () => renderOrdersTable());
        }
    });
}

function setActivePage(page) {
    document.querySelectorAll('.sidebar-item').forEach(button => {
        button.classList.toggle('active', button.dataset.page === page);
    });
    document.querySelectorAll('.admin-page-section').forEach(section => {
        section.classList.toggle('hidden', section.id !== `${page}Page`);
    });

    if (page === 'dashboard') {
        renderAdminDashboard();
    }
    if (page === 'products') {
        renderProductsTable();
    }
    if (page === 'orders') {
        renderOrdersTable();
    }
    if (page === 'customers') {
        renderCustomersTable();
    }
    if (page === 'statistics') {
        renderStatisticsPage();
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    const layout = document.getElementById('adminLayout');
    if (!sidebar || !layout) return;
    sidebar.classList.toggle('collapsed');
    layout.classList.toggle('sidebar-collapsed');
}

function toggleProfileMenu() {
    const dropdown = document.getElementById('profileDropdown');
    if (!dropdown) return;
    dropdown.classList.toggle('hidden');
}

function closeProfileMenu() {
    const dropdown = document.getElementById('profileDropdown');
    if (!dropdown) return;
    dropdown.classList.add('hidden');
}

function handleAdminSearch(event) {
    const query = event.target.value.trim().toLowerCase();
    const activeButton = document.querySelector('.sidebar-item.active');
    const page = activeButton ? activeButton.dataset.page : 'dashboard';
    if (page === 'products') {
        renderProductsTable(query);
    } else if (page === 'orders') {
        renderOrdersTable(query);
    } else if (page === 'customers') {
        renderCustomersTable(query);
    }
}

function renderAdminDashboard() {
    const orders = getOrders();
    const deliveredOrders = getDeliveredOrders();
    const revenue = deliveredOrders.reduce((sum, order) => sum + order.total, 0);
    const users = getCustomerUsers();
    const latest = orders.slice(-4).reverse();
    const top = getTopProducts();

    const statRevenue = document.getElementById('statRevenue');
    const statOrders = document.getElementById('statOrders');
    const statProducts = document.getElementById('statProducts');
    const statUsers = document.getElementById('statUsers');
    const newOrderCount = document.getElementById('newOrderCount');
    const newCustomerCount = document.getElementById('newCustomerCount');
    const orderBadge = document.getElementById('orderBadge');

    if (statRevenue) statRevenue.innerText = formatPrice(revenue);
    if (statOrders) statOrders.innerText = orders.length;
    if (statProducts) statProducts.innerText = products.length;
    if (statUsers) statUsers.innerText = users.length;
    if (newOrderCount) newOrderCount.innerText = orders.filter(order => order.status === 'Chờ xử lý').length;
    if (newCustomerCount) newCustomerCount.innerText = users.length;
    if (orderBadge) orderBadge.innerText = orders.filter(order => order.status === 'Chờ xử lý').length || '0';

    const latestOrders = document.getElementById('latestOrders');
    if (latestOrders) {
        latestOrders.innerHTML = latest.length ? latest.map(order => `
            <div class="list-item">
                <strong>${order.id}</strong>
                <span>${order.customerName}</span>
                <span>${formatPrice(order.total)}</span>
            </div>
        `).join('') : '<p>Chưa có đơn hàng mới.</p>';
    }

    const topProducts = document.getElementById('topProducts');
    if (topProducts) {
        topProducts.innerHTML = top.length ? top.map(item => `
            <div class="list-item">
                <strong>${item.name}</strong>
                <span>${item.count} đơn</span>
            </div>
        `).join('') : '<p>Chưa có sản phẩm bán chạy.</p>';
    }

    renderSalesChart();
}

function getTopProducts() {
    const sales = {};
    getOrders().forEach(order => {
        order.items.forEach(item => {
            sales[item.name] = (sales[item.name] || 0) + item.quantity;
        });
    });
    return Object.entries(sales)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 4);
}

function renderSalesChart() {
    const chart = document.getElementById('salesChart');
    if (!chart) return;
    const days = getDailyRevenue(7);
    const maxValue = Math.max(...days.map(day => day.total), 1);
    chart.innerHTML = days.map(day => {
        const height = maxValue === 0 ? 12 : Math.max((day.total / maxValue) * 100, 8);
        return `
        <div class="chart-bar-wrap">
            <div class="chart-bar" style="height:${height}%"></div>
            <span>${day.label}</span>
            <small>${formatPrice(day.total)}</small>
        </div>
    `;
    }).join('');
}

function renderProductsTable(search = '') {
    const tbody = document.getElementById('productsTable');
    if (!tbody) return;
    const filtered = products.filter(item => item.name.toLowerCase().includes(search.toLowerCase()) || item.category.toLowerCase().includes(search.toLowerCase()));
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5">Chưa có sản phẩm.</td></tr>';
        return;
    }
    tbody.innerHTML = filtered.map(item => `
        <tr>
            <td><img src="${item.image}" alt="${item.name}" class="table-image"></td>
            <td>${item.name}</td>
            <td>${formatPrice(item.price)}</td>
            <td>${item.category}</td>
            <td>
                <button class="edit-button" onclick="openProductModal(${item.id})">Sửa</button>
                <button class="delete-button" onclick="deleteProduct(${item.id})">Xóa</button>
            </td>
        </tr>
    `).join('');
}

function renderOrdersTable(search = '') {
    const tbody = document.getElementById('ordersTable');
    if (!tbody) return;

    const statusFilter = document.getElementById('orderStatusFilter')?.value || 'all';
    const paymentFilter = document.getElementById('orderPaymentFilter')?.value || 'all';
    const dateFrom = document.getElementById('orderDateFrom')?.value;
    const dateTo = document.getElementById('orderDateTo')?.value;
    const sortOrder = document.getElementById('orderSort')?.value || 'desc';

    let orders = getOrders().filter(order => {
        if (!search) return true;
        const query = search.toLowerCase();
        return order.id.toLowerCase().includes(query)
            || order.customerName.toLowerCase().includes(query)
            || order.customerPhone.includes(query);
    });

    if (statusFilter !== 'all') {
        orders = orders.filter(order => order.status === statusFilter);
    }
    if (paymentFilter !== 'all') {
        orders = orders.filter(order => order.paymentMethod === paymentFilter);
    }
    if (dateFrom) {
        orders = orders.filter(order => order.createdAt.slice(0, 10) >= dateFrom);
    }
    if (dateTo) {
        orders = orders.filter(order => order.createdAt.slice(0, 10) <= dateTo);
    }

    orders = orders.sort((a, b) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9">Chưa có đơn hàng.</td></tr>';
        return;
    }

    tbody.innerHTML = orders.map(order => {
        const actionButtons = [];
        if (order.status === 'Chờ xử lý') {
            actionButtons.push(`<button class="edit-button" onclick="updateOrderStatus('${order.id}', 'Đang chuẩn bị')">Xác nhận</button>`);
        }
        if (order.status === 'Đang chuẩn bị') {
            actionButtons.push(`<button class="edit-button" onclick="updateOrderStatus('${order.id}', 'Đang giao')">Giao</button>`);
        }
        if (order.status === 'Đang giao') {
            actionButtons.push(`<button class="edit-button" onclick="updateOrderStatus('${order.id}', 'Hoàn thành')">Hoàn thành</button>`);
        }
        return `
        <tr>
            <td>${order.id}</td>
            <td>${order.customerName}</td>
            <td>${order.customerPhone}</td>
            <td>${new Date(order.createdAt).toLocaleString('vi-VN', { hour12: false })}</td>
            <td>${formatPrice(order.total)}</td>
            <td>${order.paymentMethod || 'Không xác định'}</td>
            <td>${[order.address, order.ward, order.district].filter(Boolean).join(', ') || 'Không có'}</td>
            <td><span class="status-chip ${getStatusClass(order.status)}">${order.status}</span></td>
            <td>
                ${actionButtons.join(' ')}
                <details class="order-detail">
                    <summary>Chi tiết</summary>
                    <div class="order-detail-content">
                        ${order.items.map(item => `<div>${item.name} x${item.quantity}</div>`).join('')}
                    </div>
                </details>
            </td>
        </tr>
        `;
    }).join('');
}

function getStatusClass(status) {
    if (status === 'Chờ xử lý') return 'status-pending';
    if (status === 'Đang giao' || status === 'Đang chuẩn bị') return 'status-moving';
    if (status === 'Hoàn thành') return 'status-completed';
    if (status === 'Huỷ') return 'status-cancelled';
    return 'status-pending';
}

function renderCustomersTable(search = '') {
    const tbody = document.getElementById('customersTable');
    if (!tbody) return;
    const customers = getCustomerUsers().filter(customer => {
        if (!search) return true;
        return customer.name.toLowerCase().includes(search.toLowerCase()) || customer.email.toLowerCase().includes(search.toLowerCase()) || (customer.phone && customer.phone.includes(search));
    });
    if (customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">Chưa có khách hàng.</td></tr>';
        return;
    }
    tbody.innerHTML = customers.map(customer => `
        <tr>
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.phone || 'Không có'}</td>
            <td>${getOrders().filter(order => order.customerEmail === customer.email).length}</td>
            <td>${isCustomerLocked(customer.email) ? 'Bị khóa' : 'Hoạt động'}</td>
            <td><button class="secondary-button" onclick="toggleCustomerLock('${customer.email}'); renderCustomersTable();">${isCustomerLocked(customer.email) ? 'Mở khóa' : 'Khóa'}</button></td>
        </tr>
    `).join('');
}

function renderStatisticsPage() {
    const orders = getDeliveredOrders();
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyOrders = orders.filter(order => {
        const orderDate = new Date(order.createdAt);
        return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    });
    const monthly = monthlyOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = getOrders().length;

    const monthlyRevenue = document.getElementById('monthlyRevenue');
    const totalOrdersEl = document.getElementById('totalOrders');
    const statsChart = document.getElementById('statsRevenueChart');
    if (monthlyRevenue) monthlyRevenue.innerText = formatPrice(monthly);
    if (totalOrdersEl) totalOrdersEl.innerText = totalOrders;
    if (statsChart) {
        const days = getDailyRevenue(7);
        const maxValue = Math.max(...days.map(day => day.total), 1);
        statsChart.innerHTML = days.map(day => {
            const height = maxValue === 0 ? 12 : Math.max((day.total / maxValue) * 100, 8);
            return `
            <div class="chart-bar-wrap">
                <div class="chart-bar" style="height:${height}%"></div>
                <span>${day.label}</span>
                <small>${formatPrice(day.total)}</small>
            </div>
        `;
        }).join('');
    }
}

function openProductModal(id) {
    const modal = document.getElementById('productModal');
    const modalTitle = document.getElementById('modalTitle');
    if (!modal || !modalTitle) return;
    if (id) {
        populateProductForm(id);
        modalTitle.innerText = 'Chỉnh sửa sản phẩm';
    } else {
        clearProductForm();
        modalTitle.innerText = 'Thêm sản phẩm';
    }
    modal.classList.remove('hidden');
}

function closeProductModal() {
    const modal = document.getElementById('productModal');
    if (!modal) return;
    modal.classList.add('hidden');
    clearProductForm();
}

function deleteProduct(id) {
    removeProduct(id);
    renderProductsTable();
    showToast('Xóa sản phẩm thành công.');
}

function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerText = message;
    toast.classList.remove('hidden');
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
        toast.classList.add('hidden');
    }, 2200);
}

function logout() {
    clearCurrentUser();
    window.location.href = 'login.html';
}

function formatPrice(value) {
    return value.toLocaleString('vi-VN') + 'đ';
}

function renderProducts(list) {
    const productList = document.getElementById('productList');
    if (!productList) return;

    if (list.length === 0) {
        productList.innerHTML = '<p class="empty-cart">Không có sản phẩm phù hợp.</p>';
        return;
    }

    const html = list.map(item => `
        <div class="product">
            <img src="${item.image}" alt="${item.name}" onclick="goToProduct(${item.id})">
            <div class="product-body">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
                <div class="product-bottom">
                    <span class="price">${formatPrice(item.price)}</span>
                    <div class="product-actions">
                        <button class="primary-button" onclick="addToCart(${item.id})">Thêm</button>
                        <button class="secondary-button" onclick="goToProduct(${item.id})">Xem</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    productList.innerHTML = html;
}

function filterCategory(category, buttonElement) {
    currentCategory = category;
    document.querySelectorAll('.sidebar-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });
    document.querySelectorAll('.sidebar-item.account-item').forEach(btn => btn.classList.remove('active'));

    let filtered = products;
    if (category === 'Hot') {
        filtered = [...products]
            .sort((a, b) => b.price - a.price)
            .slice(0, 8);
    } else if (category === 'Bán chạy') {
        const top = getTopProducts().map(item => products.find(product => product.name === item.name)).filter(Boolean);
        filtered = top.length ? top : products.slice(0, 8);
    } else if (category !== 'Tất cả') {
        filtered = products.filter(item => item.category === category);
    }
    renderProducts(filtered);
}

function renderCategoryButtons() {
    const container = document.getElementById('categoryButtons');
    if (!container) return;
    const categories = [
        { name: 'Hot', icon: '🔥' },
        { name: 'Bán chạy', icon: '⭐' },
        { name: 'Bánh tráng', icon: '🥗' },
        { name: 'Đồ chiên', icon: '🍢' },
        { name: 'Trà sữa', icon: '🧋' },
        { name: 'Snack', icon: '🍟' },
        { name: 'Combo', icon: '🎁' }
    ];

    container.innerHTML = categories.map(category => `
        <button class="sidebar-item${category.name === currentCategory ? ' active' : ''}" data-category="${category.name}" onclick="filterCategory('${category.name}', this)">
            <span>${category.icon} ${category.name}</span>
            ${category.name === 'Combo' ? '<span class="menu-badge">Hot</span>' : ''}
        </button>
    `).join('');
}

function showAllCategories() {
    const firstButton = document.querySelector('#categoryButtons .sidebar-item');
    if (firstButton) {
        firstButton.click();
    } else {
        filterCategory('Hot', null);
    }
}

function searchProducts() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const filtered = products.filter(item => {
        let matchesCategory = true;
        if (currentCategory === 'Bán chạy') {
            const topNames = getTopProducts().map(product => product.name);
            matchesCategory = topNames.includes(item.name);
        } else if (currentCategory === 'Hot') {
            const hotList = [...products].sort((a, b) => b.price - a.price).slice(0, 8).map(product => product.id);
            matchesCategory = hotList.includes(item.id);
        } else if (currentCategory !== 'Tất cả') {
            matchesCategory = item.category === currentCategory;
        }
        const matchesQuery = item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
    });
    renderProducts(filtered);
}

function addToCart(id) {
    const product = products.find(item => item.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    updateCartCount();
    renderCart();
}

function goToCheckout() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'customer-login.html';
        return;
    }
    if (user.role !== 'customer') {
        redirectToDashboard(user);
        return;
    }
    window.location.href = 'checkout.html';
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.innerText = count;
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    if (!cartItems || !cartTotal) return;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Chưa có sản phẩm trong giỏ.</p>';
        cartTotal.innerText = '0đ';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div>
                <strong>${item.name}</strong>
                <p>${formatPrice(item.price)} x ${item.quantity}</p>
            </div>
            <div class="cart-quantity-buttons">
                <button onclick="changeQuantity(${item.id}, -1)">-</button>
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartTotal.innerText = formatPrice(total);
}

function changeQuantity(id, delta) {
    const item = cart.find(product => product.id === id);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(product => product.id !== id);
    }
    saveCart();
    updateCartCount();
    renderCart();
}

function openCart() {
    const modal = document.getElementById('cartModal');
    if (modal) {
        modal.classList.remove('hidden');
        renderCart();
    }
}

function closeCart() {
    const modal = document.getElementById('cartModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function renderAdminProducts() {
    const list = document.getElementById('adminProductList');
    if (!list) return;

    if (products.length === 0) {
        list.innerHTML = '<p class="empty-cart">Không có sản phẩm nào.</p>';
        return;
    }

    list.innerHTML = products.map(item => `
        <div class="admin-product">
            <img src="${item.image}" alt="${item.name}">
            <div class="admin-product-info">
                <h3>${item.name}</h3>
                <p>${item.category} · ${formatPrice(item.price)}</p>
            </div>
            <button class="remove-button" onclick="removeProduct(${item.id})">Xóa</button>
        </div>
    `).join('');
}

function renderCustomerList() {
    const list = document.getElementById('customerList');
    if (!list) return;

    const customers = getCustomerUsers();
    if (customers.length === 0) {
        list.innerHTML = '<p class="empty-cart">Chưa có khách hàng nào.</p>';
        return;
    }

    list.innerHTML = customers.map(customer => {
        const locked = isCustomerLocked(customer.email);
        return `
        <div class="customer-item">
            <div>
                <strong>${customer.name}</strong>
                <p>${customer.email}</p>
                <p>Điện thoại: ${customer.phone || 'Không có'}</p>
            </div>
            <div class="customer-actions">
                <button class="secondary-button" onclick="toggleCustomerLock('${customer.email}')">
                    ${locked ? 'Mở khóa' : 'Khóa'}
                </button>
            </div>
        </div>
    `;
    }).join('');
}

function toggleCustomerLock(email) {
    const lockedList = getLockedCustomers();
    const index = lockedList.indexOf(email);
    if (index === -1) {
        lockedList.push(email);
    } else {
        lockedList.splice(index, 1);
    }
    saveLockedCustomers(lockedList);
    renderCustomerList();
    renderCustomersTable();
}

function getTodayOrders() {
    const orders = getOrders();
    const todayKey = new Date().toISOString().slice(0, 10);
    return orders.filter(order => order.createdAt.slice(0, 10) === todayKey);
}

function renderDashboardStats() {
    const orderTodayCount = getTodayOrders().length;
    const revenueToday = getTodayOrders().reduce((sum, order) => sum + order.total, 0);
    const pendingOrders = getOrders().filter(order => order.status === 'Chờ xử lý').length;

    const adminProductsCount = document.getElementById('adminProductsCount');
    if (adminProductsCount) {
        adminProductsCount.innerText = products.length;
    }

    const adminCustomersCount = document.getElementById('adminCustomersCount');
    if (adminCustomersCount) {
        adminCustomersCount.innerText = getCustomerUsers().length;
    }

    const adminOrdersToday = document.getElementById('adminOrdersToday');
    if (adminOrdersToday) {
        adminOrdersToday.innerText = orderTodayCount;
    }

    const adminRevenueToday = document.getElementById('adminRevenueToday');
    if (adminRevenueToday) {
        adminRevenueToday.innerText = formatPrice(revenueToday);
    }

    const adminPendingOrders = document.getElementById('adminPendingOrders');
    if (adminPendingOrders) {
        adminPendingOrders.innerText = pendingOrders;
    }
}

function renderProductManagement() {
    const form = document.getElementById('productForm');
    const categoryInput = document.getElementById('productCategory');
    if (form && categoryInput) {
        const categories = getCategories().filter(c => c !== 'Tất cả');
        const dataList = document.getElementById('categoryList');
        if (dataList) {
            dataList.innerHTML = categories.map(category => `<option value="${category}"></option>`).join('');
        }
    }

    const list = document.getElementById('adminProductList');
    if (!list) return;

    if (products.length === 0) {
        list.innerHTML = '<p class="empty-cart">Không có sản phẩm nào.</p>';
        return;
    }

    list.innerHTML = products.map(item => `
        <div class="admin-product">
            <img src="${item.image}" alt="${item.name}">
            <div class="admin-product-info">
                <h3>${item.name}</h3>
                <p>${item.category} · ${formatPrice(item.price)}</p>
                <p>${item.description}</p>
            </div>
            <div class="admin-product-actions">
                <button class="secondary-button" onclick="populateProductForm(${item.id})">Sửa</button>
                <button class="remove-button" onclick="removeProduct(${item.id})">Xóa</button>
            </div>
        </div>
    `).join('');
}

function populateProductForm(id) {
    const product = products.find(item => item.id === id);
    if (!product) return;

    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productImage').value = product.image;
    document.getElementById('productDescription').value = product.description;
    const imageFileInput = document.getElementById('productImageFile');
    if (imageFileInput) imageFileInput.value = '';
    setProductImagePreview(product.image);
}

function clearProductForm() {
    const fields = ['productId', 'productName', 'productCategory', 'productPrice', 'productImage', 'productDescription'];
    fields.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = '';
    });
    const imageFileInput = document.getElementById('productImageFile');
    if (imageFileInput) imageFileInput.value = '';
    setProductImagePreview('');
}

function setProductImagePreview(src) {
    const preview = document.getElementById('productImagePreview');
    if (!preview) return;
    if (!src) {
        preview.src = '';
        preview.classList.add('hidden');
        return;
    }
    preview.src = src;
    preview.classList.remove('hidden');
}

function handleProductImageFileChange(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.addEventListener('load', e => {
        const dataUrl = e.target.result;
        const imageInput = document.getElementById('productImage');
        if (imageInput) imageInput.value = dataUrl;
        setProductImagePreview(dataUrl);
    });
    reader.readAsDataURL(file);
}

function handleProductFormSubmit(event) {
    event.preventDefault();
    const id = parseInt(document.getElementById('productId').value, 10);
    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value.trim();
    const price = parseInt(document.getElementById('productPrice').value, 10);
    const image = document.getElementById('productImage').value.trim();
    const description = document.getElementById('productDescription').value.trim();

    if (!name || !category || !price || !image || !description) {
        return;
    }

    if (id && products.some(item => item.id === id)) {
        const product = products.find(item => item.id === id);
        product.name = name;
        product.category = category;
        product.price = price;
        product.image = image;
        product.description = description;
    } else {
        const newId = products.length ? Math.max(...products.map(item => item.id)) + 1 : 1;
        products.push({ id: newId, name, category, price, image, description });
    }

    saveProducts();
    saveCategories([...new Set([...loadCategories(), category])]);
    renderProductsTable();
    renderDashboardStats();
    renderStatisticsPage();
    showToast('Lưu sản phẩm thành công.');
    closeProductModal();
}

function renderCategoryManagement() {
    const list = document.getElementById('categoryListPanel');
    if (!list) return;

    const categories = getCategories().filter(c => c !== 'Tất cả');
    if (categories.length === 0) {
        list.innerHTML = '<p class="empty-cart">Chưa có danh mục nào.</p>';
        return;
    }

    list.innerHTML = categories.map(category => `
        <div class="category-item">
            <span>${category}</span>
            <button class="secondary-button" onclick="removeCategory('${category}')">Xóa</button>
        </div>
    `).join('');
}

function removeCategory(category) {
    const categories = loadCategories().filter(item => item !== category);
    saveCategories(categories);
    renderCategoryManagement();
}

function renderReviewModeration() {
    const list = document.getElementById('reviewList');
    if (!list) return;

    if (reviews.length === 0) {
        list.innerHTML = '<p class="empty-cart">Chưa có đánh giá nào.</p>';
        return;
    }

    list.innerHTML = reviews.map(review => `
        <div class="review-item">
            <div>
                <strong>${review.reviewer}</strong> - <small>${review.rating} sao</small>
                <p>${review.comment}</p>
                <span>Trạng thái: ${review.status}</span>
            </div>
            <div class="review-actions">
                ${review.status !== 'Đã duyệt' ? `<button class="secondary-button" onclick="updateReviewStatus(${review.id}, 'Đã duyệt')">Duyệt</button>` : ''}
                ${review.status !== 'Từ chối' ? `<button class="remove-button" onclick="updateReviewStatus(${review.id}, 'Từ chối')">Từ chối</button>` : ''}
            </div>
        </div>
    `).join('');
}

function updateOrderStatus(orderId, status) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    order.status = status;
    saveOrders(orders);
    renderOrdersTable();
    renderAdminOrders();
    renderAdminDashboard();
    renderStatisticsPage();
}

function renderCheckoutItems() {
    const list = document.getElementById('checkoutItems');
    const totalElement = document.getElementById('checkoutTotal');
    if (!list || !totalElement) return;

    if (cart.length === 0) {
        list.innerHTML = '<p class="empty-cart">Giỏ hàng trống. Vui lòng thêm sản phẩm.</p>';
        totalElement.innerText = '0đ';
        return;
    }

    list.innerHTML = cart.map(item => `
        <div class="checkout-item">
            <div>
                <strong>${item.name}</strong>
                <p>${item.quantity} x ${formatPrice(item.price)}</p>
            </div>
            <span>${formatPrice(item.price * item.quantity)}</span>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalElement.innerText = formatPrice(total);
}

function initCheckoutPage() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'customer-login.html';
        return;
    }
    if (user.role !== 'customer') {
        redirectToDashboard(user);
        return;
    }

    renderCheckoutItems();

    const receiverName = document.getElementById('receiverName');
    const receiverPhone = document.getElementById('receiverPhone');
    if (receiverName) receiverName.value = user.name || '';
    if (receiverPhone && user.phone) receiverPhone.value = user.phone;

    const checkoutForm = document.getElementById('checkoutForm');
    const checkoutError = document.getElementById('checkoutError');
    if (!checkoutForm) return;

    checkoutForm.addEventListener('submit', event => {
        event.preventDefault();
        checkoutError.innerText = '';

        if (cart.length === 0) {
            checkoutError.innerText = 'Giỏ hàng trống. Vui lòng thêm sản phẩm.';
            return;
        }

        const order = {
            id: getNextOrderId(),
            customerEmail: user.email,
            customerName: document.getElementById('receiverName').value.trim(),
            customerPhone: document.getElementById('receiverPhone').value.trim(),
            address: document.getElementById('address').value.trim(),
            district: document.getElementById('district').value.trim(),
            ward: document.getElementById('ward').value.trim(),
            deliveryType: document.getElementById('deliveryType').value,
            paymentMethod: document.querySelector('input[name="payment"]:checked').value,
            items: cart.map(item => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity })),
            total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
            status: 'Chờ xử lý',
            createdAt: new Date().toISOString()
        };

        addOrder(order);
        clearCart();
        window.location.href = 'order-success.html';
    });
}

function initOrderSuccessPage() {
    const orderId = localStorage.getItem(LAST_ORDER_KEY) || '#DH000';
    const orderIdElement = document.getElementById('orderId');
    if (orderIdElement) {
        orderIdElement.innerText = orderId;
    }
}

function renderAdminOrders() {
    const list = document.getElementById('adminOrderList');
    if (!list) return;

    const orders = getOrders();
    if (orders.length === 0) {
        list.innerHTML = '<p class="empty-cart">Chưa có đơn hàng nào.</p>';
        return;
    }

    list.innerHTML = orders.map(order => `
        <div class="admin-order">
            <div class="order-header">
                <div>
                    <strong>${order.id}</strong>
                    <p>${order.customerName} - ${order.customerPhone}</p>
                </div>
                <span class="order-status ${order.status.replace(/\s+/g, '-').toLowerCase()}">${order.status}</span>
            </div>
            <div class="order-info">
                <p><strong>Địa chỉ:</strong> ${order.address}, ${order.ward}, ${order.district}, Cần Thơ</p>
                <p><strong>Giao:</strong> ${order.deliveryType} · <strong>Thanh toán:</strong> ${order.paymentMethod}</p>
                <p><strong>Tổng:</strong> ${formatPrice(order.total)}</p>
            </div>
            <div class="order-actions">
                ${order.status === 'Chờ xử lý' ? `<button class="primary-button" onclick="updateOrderStatus('${order.id}', 'Đang chuẩn bị')">Xác nhận</button>` : ''}
                ${order.status === 'Đang chuẩn bị' ? `<button class="primary-button" onclick="updateOrderStatus('${order.id}', 'Đang giao')">Giao hàng</button>` : ''}
                ${order.status === 'Đang giao' ? `<button class="primary-button" onclick="updateOrderStatus('${order.id}', 'Hoàn thành')">Hoàn thành</button>` : ''}
            </div>
        </div>
    `).join('');
}

function removeProduct(id) {
    const index = products.findIndex(item => item.id === id);
    if (index === -1) return;
    products.splice(index, 1);
    saveProducts();
    renderProductManagement();
    renderAdminProducts();
    renderProductsTable();
    renderDashboardStats();
    renderStatisticsPage();
}

function initApp() {
    products = loadProducts();
    reviews = loadReviews();
    loadCart();

    if (document.getElementById('loginSelection')) {
        initLoginSelectionPage();
    }
    if (document.getElementById('adminLoginForm')) {
        initAdminLoginPage();
    }
    if (document.getElementById('customerLoginForm')) {
        initCustomerLoginPage();
    }
    if (document.getElementById('registerForm')) {
        initRegisterPage();
    }
    if (document.getElementById('checkoutForm')) {
        initCheckoutPage();
    }
    if (document.getElementById('orderId')) {
        initOrderSuccessPage();
    }
    if (document.getElementById('productList')) {
        initCustomerPage();
    }
    if (document.getElementById('adminLayout')) {
        initAdminPage();
    }
    updateCartCount();
}

window.addEventListener('DOMContentLoaded', initApp);