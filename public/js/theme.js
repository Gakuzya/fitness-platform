// Инициализация темы
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const body = document.body;
    
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
        updateToggleButton(true);
    } else {
        updateToggleButton(false);
    }
}

// Переключение темы
function toggleTheme() {
    const body = document.body;
    const isLight = body.classList.toggle('light-mode');
    
    if (isLight) {
        localStorage.setItem('theme', 'light');
    } else {
        localStorage.setItem('theme', 'dark');
    }
    
    updateToggleButton(isLight);
}

// Визуальное обновление кнопки
function updateToggleButton(isLight) {
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
        themeBtn.textContent = isLight ? 'Темная тема' : 'Светлая тема';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.addEventListener('click', toggleTheme);
});
