// ================== AUTH STATE ==================
window.isLoggedIn = false;
window.currentUser = null;

// ================== MODAL ==================
function openLoginModal() {
    document.getElementById('loginModal').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}
function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}
function openRegisterModal() {
    closeLoginModal();
    alert('Chức năng đăng ký sẽ được cập nhật sớm!');
}

// ================== LOGIN ==================
function handleLogin() {
    const username = document.querySelector('#loginForm input[type="text"]').value.trim();
    const password = document.querySelector('#loginForm input[type="password"]').value.trim();

    if (!username || !password) {
        showNotification('Vui lòng điền đầy đủ thông tin đăng nhập!', 'error');
        return;
    }
    loginUser(username, password);
}

function loginUser(username, password) {
    window.isLoggedIn = true;
    window.currentUser = username;

    // Save session
    localStorage.setItem('currentUser', username);
    localStorage.setItem('isLoggedIn', 'true');

    // Nếu user chưa có tin thì tạo mới
    if (!localStorage.getItem('properties_' + username)) {
        localStorage.setItem('properties_' + username, JSON.stringify([]));
    }

    updateUIAfterLogin();
    closeLoginModal();
    showNotification('Đăng nhập thành công!', 'success');
}

function logoutUser() {
    window.isLoggedIn = false;
    window.currentUser = null;

    // clear session
    localStorage.removeItem('currentUser');
    localStorage.setItem('isLoggedIn', 'false');

    updateUIAfterLogout();
    showNotification('Đã đăng xuất thành công!', 'info');

    // ✅ quay về trang index.html
    window.location.href = "index.html";
}

// ================== UI UPDATE ==================
function updateUIAfterLogin() {
    const loginBtn = document.querySelector('.login-btn');
    const propertyManagement = document.getElementById('propertyManagement');

    if (loginBtn) {
        loginBtn.innerHTML = `<i class="fas fa-user mr-2"></i>${window.currentUser}`;
        loginBtn.onclick = showUserMenu;
    }

    if (propertyManagement) {
        propertyManagement.classList.remove('hidden');
        updateUserProperties();
    }

    renderAuthButtons();
}

function updateUIAfterLogout() {
    const loginBtn = document.querySelector('.login-btn');
    const propertyManagement = document.getElementById('propertyManagement');

    if (loginBtn) {
        loginBtn.innerHTML = '<i class="fas fa-user mr-2"></i>Đăng nhập';
        loginBtn.onclick = openLoginModal;
    }

    if (propertyManagement) {
        propertyManagement.classList.add('hidden');
        document.getElementById('userProperties').innerHTML = '';
    }

    renderAuthButtons();
}

// ================== PROPERTY ==================
function updateUserProperties() {
    if (!window.currentUser) return;
    const properties = JSON.parse(localStorage.getItem('properties_' + window.currentUser)) || [];
    const tbody = document.getElementById('userProperties');
    if (!tbody) return;
    tbody.innerHTML = '';

    properties.forEach((p, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.title}</td>
            <td>${Number(p.price).toLocaleString()} đ</td>
            <td class="hidden md:table-cell">${p.date || ''}</td>
            <td>
                <button onclick="deleteProperty(${index})" class="delete-btn">Xóa</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteProperty(index) {
    if (!window.currentUser) return;
    let properties = JSON.parse(localStorage.getItem('properties_' + window.currentUser)) || [];
    properties.splice(index, 1);
    localStorage.setItem('properties_' + window.currentUser, JSON.stringify(properties));
    updateUserProperties();
}

// ================== INIT ==================
function checkLoginOnLoad() {
    const user = localStorage.getItem('currentUser');
    const isLogged = localStorage.getItem('isLoggedIn') === 'true';
    if (user && isLogged) {
        window.isLoggedIn = true;
        window.currentUser = user;
        updateUIAfterLogin();
    } else {
        updateUIAfterLogout();
    }
}

// ================== USER MENU ==================
function showUserMenu() {
    const oldMenu = document.querySelector('.user-menu-container');
    if (oldMenu) oldMenu.remove();

    const menu = document.createElement('div');
    menu.className = 'user-menu-container';
    menu.innerHTML = `
        <div class="user-menu">
            <div class="user-info">
                <i class="fas fa-user-circle"></i>
                <span>${window.currentUser}</span>
            </div>
            <div class="menu-items">
                <button onclick="showUserProfile()" class="menu-item">
                    <i class="fas fa-user"></i> Hồ sơ
                </button>
                <button onclick="showUserSettings()" class="menu-item">
                    <i class="fas fa-cog"></i> Cài đặt
                </button>
                <button onclick="logoutUser()" class="menu-item logout">
                    <i class="fas fa-sign-out-alt"></i> Đăng xuất
                </button>
            </div>
        </div>
    `;

    Object.assign(menu.style, {
        position: 'absolute',
        top: '60px',
        right: '10px',
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        zIndex: '1000',
        minWidth: '200px'
    });

    document.body.appendChild(menu);

    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            if (!menu.contains(e.target) && !document.querySelector('.login-btn').contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        });
    }, 0);
}

function showUserProfile() {
    showNotification('Chức năng hồ sơ sẽ sớm cập nhật!', 'info');
}
function showUserSettings() {
    showNotification('Chức năng cài đặt sẽ sớm cập nhật!', 'info');
}

// ================== NOTIFICATION ==================
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;

    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '12px 20px',
        borderRadius: '8px',
        background: type === 'success' ? '#10b981' :
                   type === 'error' ? '#ef4444' : '#3b82f6',
        color: 'white',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        zIndex: '10000',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        minWidth: '300px',
        marginTop: document.querySelectorAll('.notification').length * 70 + 'px'
    });

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentElement) notification.remove();
    }, 4000);
}

// ================== RENDER AUTH BUTTONS ==================
function renderAuthButtons() {
    const authButtons = document.getElementById("auth-buttons");
    const mobileMenu = document.getElementById("mobile-menu");

    if (!authButtons || !mobileMenu) return;

    if (window.isLoggedIn) {
        authButtons.innerHTML = `
            <button onclick="logoutUser()" class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">Đăng xuất</button>
            <a href="admin.html" class="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">Đăng tin</a>
        `;
        mobileMenu.innerHTML = `
            <nav class="flex flex-col space-y-4 px-6 py-4 font-medium">
              <a href="index.html" class="hover:text-purple-500">Trang chủ</a>
              <a href="contact.html" class="hover:text-purple-500">Liên hệ</a>
              <a href="about.html" class="hover:text-purple-500">Giới thiệu</a>
              <button onclick="logoutUser()" class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-center">Đăng xuất</button>
              <a href="admin.html" class="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 text-center">Đăng tin</a>
            </nav>
        `;
    } else {
        authButtons.innerHTML = `
            <a href="login.html" class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">Đăng nhập</a>
            <a href="admin.html" class="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">Đăng tin</a>
        `;
        mobileMenu.innerHTML = `
            <nav class="flex flex-col space-y-4 px-6 py-4 font-medium">
              <a href="index.html" class="hover:text-purple-500">Trang chủ</a>
              <a href="contact.html" class="hover:text-purple-500">Liên hệ</a>
              <a href="about.html" class="hover:text-purple-500">Giới thiệu</a>
              <a href="login.html" class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-center">Đăng nhập</a>
              <a href="admin.html" class="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 text-center">Đăng tin</a>
            </nav>
        `;
    }
}

// ================== SHORTCUTS ==================
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeLoginModal();
    }
});
document.addEventListener('DOMContentLoaded', checkLoginOnLoad);
