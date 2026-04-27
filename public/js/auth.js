// Функции для работы с JWT
function setToken(token) {
    localStorage.setItem('token', token);
}

function getToken() {
    return localStorage.setItem('token');
}

function removeToken() {
    localStorage.removeItem('token');
}

function isLoggedIn() {
    return !!localStorage.getItem('token');
}

function getRoleFromToken() {
    const token = localStorage.getItem('token');
    if (!token) return 'user';
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.role || 'user';
    } catch(e) { return 'user'; }
}

// Обновление UI на основе статуса входа
function updateAuthUI() {
    const loggedIn = isLoggedIn();
    const role = getRoleFromToken();
    const authLinksIcons = document.querySelectorAll('.auth-link');
    const guestLinks = document.querySelectorAll('.guest-link');
    const protectedSections = ['profile', 'forum'];

    if (loggedIn) {
        authLinksIcons.forEach(el => {
            if (el.classList.contains('admin-only') && role !== 'admin') {
                el.style.display = 'none';
            } else {
                el.style.display = 'block';
            }
        });
        guestLinks.forEach(el => el.style.display = 'none');
    } else {
        authLinksIcons.forEach(el => el.style.display = 'none');
        guestLinks.forEach(el => el.style.display = 'block');
    }
}

async function register(name, email, password) {
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await response.json();
        
        if (response.ok && data.token) {
            setToken(data.token);
            updateAuthUI();
            alert('Регистрация успешна!');
            return true;
        } else {
            alert(data.error || 'Ошибка регистрации');
            return false;
        }
    } catch (e) {
        console.error(e);
        return false;
    }
}

async function login(email, password) {
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        
        if (response.ok && data.token) {
            setToken(data.token);
            updateAuthUI();
            alert('С возвращением!');
            return true;
        } else {
            alert(data.error || 'Ошибка входа');
            return false;
        }
    } catch (e) {
        console.error(e);
        return false;
    }
}

function logout() {
    removeToken();
    localStorage.setItem('goto', 'news');
    window.location.reload();
}

async function fetchProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch('/api/user', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
            document.getElementById('profile-name-display').textContent = data.name;
            const nameInput = document.getElementById('profile-name-input');
            if (nameInput) nameInput.value = data.name;
            document.getElementById('profile-email').value = data.email;
            document.getElementById('profile-goal').value = data.goal || '';
            
            const xpEl = document.getElementById('profile-xp');
            if (xpEl) xpEl.textContent = data.xp || 0;
            const rankEl = document.getElementById('profile-rank');
            if (rankEl) rankEl.textContent = data.rank || 'Новичок';
        }
    } catch (e) {
        console.error('Failed to load profile', e);
    }
}

// Привязка обработчиков
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    fetchProfile();

    const goto = localStorage.getItem('goto');
    if (goto) {
        localStorage.removeItem('goto');
        const btn = document.querySelector(`.nav-btn[data-target="${goto}"]`);
        if (btn) btn.click();
    }

    document.getElementById('login-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;
        if (await login(email, pass)) {
            localStorage.setItem('goto', 'profile');
            window.location.reload();
        }
    });

    document.getElementById('register-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-password').value;
        if (await register(name, email, pass)) {
            localStorage.setItem('goto', 'profile');
            window.location.reload();
        }
    });

    document.getElementById('logout-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        removeToken();
        localStorage.setItem('goto', 'news');
        window.location.reload();
    });

    document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('profile-name-input').value;
        const email = document.getElementById('profile-email').value;
        const goal = document.getElementById('profile-goal').value;
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('/api/user', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name, email, goal })
            });
            const data = await response.json();
            if (response.ok && data.token) {
                setToken(data.token);
                alert('Профиль обновлен!');
                fetchProfile();
            } else {
                alert(data.error || 'Ошибка');
            }
        } catch (err) {
            console.error(err);
        }
    });

    document.getElementById('delete-account-btn')?.addEventListener('click', async () => {
        if (!confirm('Вы уверены, что хотите НАВСЕГДА удалить свой аккаунт?')) return;
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('/api/user', {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                alert('Ваш аккаунт был успешно удален.');
                logout();
            } else {
                alert('Ошибка при удалении');
            }
        } catch (err) {
            console.error(err);
        }
    });
});
