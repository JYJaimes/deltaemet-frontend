const API_URL = 'http://localhost:3000/api/v1';
// Token and User session state helpers using localStorage
function getJwtToken() {
    return localStorage.getItem('jwtToken') || '';
}

function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    try {
        return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
        return null;
    }
}

function setSession(token, user) {
    localStorage.setItem('jwtToken', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('currentUser');
}

function logout() {
    clearSession();
    window.location.href = 'index.html';
}

// Route guard based on user roles
function checkAuth(requiredRole) {
    const token = getJwtToken();
    const user = getCurrentUser();

    if (!token || !user) {
        clearSession();
        window.location.href = 'index.html';
        return null;
    }

    if (requiredRole && user.role !== requiredRole) {
        // Redirect to correct dashboard based on actual role
        if (user.role === 'RESIDENTE') {
            window.location.href = 'resident.html';
        } else if (user.role === 'GESTOR') {
            window.location.href = 'manager.html';
        } else if (user.role === 'SUPER_ADMIN') {
            window.location.href = 'admin.html';
        } else {
            clearSession();
            window.location.href = 'index.html';
        }
        return null;
    }

    return { token, user };
}

// Theme management helpers (Dark / Light Mode)
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark'; // Dark theme as default
    setTheme(savedTheme);
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-bs-theme', theme); // Set Bootstrap native theme
    localStorage.setItem('theme', theme);
    
    // Update switch toggle UI button if it exists
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
        if (theme === 'dark') {
            themeBtn.innerHTML = '<i class="bi bi-sun-fill me-1"></i> Modo Claro';
            themeBtn.className = 'btn btn-outline-light btn-sm ms-2';
        } else {
            themeBtn.innerHTML = '<i class="bi bi-moon-fill me-1"></i> Modo Oscuro';
            themeBtn.className = 'btn btn-outline-dark btn-sm ms-2';
        }
    }
}

function toggleTheme() {
    const currentTheme = localStorage.getItem('theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

