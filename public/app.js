// URL бэкенда (так как мы раздаем статику из того же Express сервера, можем использовать относительный путь)
const API_URL = '/api';

// Состояние приложения
let state = {
    workouts: [],
    meals: []
};

// DOM Элементы
const navButtons = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.view-section');

// Контейнеры для списков
const workoutsListEl = document.getElementById('workouts-list');
const mealsListEl = document.getElementById('meals-list');

// Формы
const workoutForm = document.getElementById('workout-form');
const mealForm = document.getElementById('meal-form');

// Дашборд элементы
const totalWorkoutsCount = document.getElementById('total-workouts-count');
const burnedCaloriesEl = document.getElementById('burned-calories');
const consumedCaloriesEl = document.getElementById('consumed-calories');

// ========================
// Навигация (SPA Routing)
// ========================
navButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Удаляем класс active у всех кнопок и секций
        navButtons.forEach(b => b.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        
        // Добавляем active к нажатой кнопке и целевой секции
        const targetId = btn.getAttribute('data-target');
        btn.classList.add('active');
        document.getElementById(targetId).classList.add('active');
        
        // При возврате на дашборд обновляем статистику
        if (targetId === 'dashboard') {
            updateDashboard();
        }
    });
});

// ========================
// Fetch Requests
// ========================

// Вспомогательная функция для получения хедеров
function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Универсальная функция для GET запросов
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${API_URL}/${endpoint}`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) throw new Error('Ошибка при загрузке данных');
        return await response.json();
    } catch (error) {
        console.error(error);
        return [];
    }
}

// Универсальная функция для POST запросов
async function postData(endpoint, data) {
    try {
        const response = await fetch(`${API_URL}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) throw new Error('Ошибка при добавлении');
        return await response.json();
    } catch (error) {
        console.error(error);
        alert('Не удалось добавить запись');
        return null;
    }
}

// Универсальная функция удаления (DELETE)
async function deleteData(endpoint, id) {
    try {
        const response = await fetch(`${API_URL}/${endpoint}/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        
        if (!response.ok) throw new Error('Ошибка при удалении');
        return await response.json();
    } catch (error) {
        console.error(error);
        alert('Не удалось удалить запись');
        return null;
    }
}

// ========================
// Тренировки (Workouts)
// ========================

// Рендер списка тренировок
function renderWorkouts() {
    workoutsListEl.innerHTML = '';
    
    if (state.workouts.length === 0) {
        workoutsListEl.innerHTML = '<div class="empty-state">Пока нет записей. Добавьте первую тренировку!</div>';
        return;
    }

    // Рендерим каждую карточку
    state.workouts.forEach(workout => {
        const card = document.createElement('div');
        card.className = 'data-card glass';
        
        // Форматируем дату (выводим только время для красоты или локальную дату)
        const dateObj = new Date(workout.date);
        const dateStr = dateObj.toLocaleDateString('ru-RU') + ' ' + dateObj.toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'});

        card.innerHTML = `
            <div class="card-info">
                <h3>${workout.title}</h3>
                <div class="card-meta">
                    <span class="badge">${workout.duration} мин</span>
                    <span class="badge green">-${workout.calories} ккал</span>
                    <span>${dateStr}</span>
                </div>
            </div>
            <button class="btn-delete" title="Удалить" data-id="${workout.id}"></button>
        `;

        workoutsListEl.appendChild(card);
    });

    // Навешиваем обработчики на кнопки удаления
    document.querySelectorAll('#workouts-list .btn-delete').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.target.getAttribute('data-id');
            await deleteWorkout(id);
        });
    });
}

// Загрузка тренировок с бэкенда
async function loadWorkouts() {
    workoutsListEl.innerHTML = '<div class="loading">Загрузка...</div>';
    state.workouts = await fetchData('workouts');
    renderWorkouts();
    updateDashboard();
}

// Добавление новой тренировки
workoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('workout-title').value;
    const duration = document.getElementById('workout-duration').value;
    const calories = document.getElementById('workout-calories').value;
    
    // Блокируем кнопку на время отправки
    const btn = workoutForm.querySelector('button');
    const originalText = btn.textContent;
    btn.textContent = 'Добавление...';
    btn.disabled = true;

    const newWorkout = await postData('workouts', { title, duration, calories });
    
    if (newWorkout) {
        state.workouts.push(newWorkout); // Добавляем локально
        renderWorkouts(); // Перерисовываем список
        updateDashboard(); // Обновляем стату
        workoutForm.reset(); // Очищаем форму
    }
    
    btn.textContent = originalText;
    btn.disabled = false;
});

// Удаление тренировки
async function deleteWorkout(id) {
    const success = await deleteData('workouts', id);
    if (success) {
        // Удаляем локально
        state.workouts = state.workouts.filter(w => w.id != id);
        renderWorkouts();
        updateDashboard();
    }
}

// ========================
// Питание (Meals)
// ========================

// Рендер списка питания
function renderMeals() {
    mealsListEl.innerHTML = '';
    
    if (state.meals.length === 0) {
        mealsListEl.innerHTML = '<div class="empty-state">Пока нет записей. Добавьте первый прием пищи!</div>';
        return;
    }

    state.meals.forEach(meal => {
        const card = document.createElement('div');
        card.className = 'data-card glass';
        
        const dateObj = new Date(meal.date);
        const dateStr = dateObj.toLocaleDateString('ru-RU') + ' ' + dateObj.toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'});

        card.innerHTML = `
            <div class="card-info">
                <h3>${meal.name}</h3>
                <div class="card-meta">
                    <span class="badge blue">${meal.type}</span>
                    <span class="badge red">+${meal.calories} ккал</span>
                    <span>${dateStr}</span>
                </div>
            </div>
            <button class="btn-delete" title="Удалить" data-id="${meal.id}"></button>
        `;

        mealsListEl.appendChild(card);
    });

    document.querySelectorAll('#meals-list .btn-delete').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.target.getAttribute('data-id');
            await deleteMeal(id);
        });
    });
}

// Загрузка питания
async function loadMeals() {
    mealsListEl.innerHTML = '<div class="loading">Загрузка...</div>';
    state.meals = await fetchData('meals');
    renderMeals();
    updateDashboard();
}

// Добавление еды
mealForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('meal-name').value;
    const type = document.getElementById('meal-type').value;
    const calories = document.getElementById('meal-calories').value;
    
    const btn = mealForm.querySelector('button');
    const originalText = btn.textContent;
    btn.textContent = 'Добавление...';
    btn.disabled = true;

    const newMeal = await postData('meals', { name, type, calories });
    
    if (newMeal) {
        state.meals.push(newMeal);
        renderMeals();
        updateDashboard();
        mealForm.reset();
    }
    
    btn.textContent = originalText;
    btn.disabled = false;
});

// Удаление еды
async function deleteMeal(id) {
    const success = await deleteData('meals', id);
    if (success) {
        state.meals = state.meals.filter(m => m.id != id);
        renderMeals();
        updateDashboard();
    }
}

// ========================
// Дашборд Статистика
// ========================
function updateDashboard() {
    // Количество тренировок (всего)
    totalWorkoutsCount.textContent = state.workouts.length;
    
    // Сумма сожженных калорий
    const totalBurned = state.workouts.reduce((acc, curr) => acc + curr.calories, 0);
    burnedCaloriesEl.innerHTML = `${totalBurned} <span class="unit">ккал</span>`;
    
    // Сумма потребленных калорий
    const totalConsumed = state.meals.reduce((acc, curr) => acc + curr.calories, 0);
    consumedCaloriesEl.innerHTML = `${totalConsumed} <span class="unit">ккал</span>`;
}

// ========================
// Инициализация при загрузке страницы
// ========================
document.addEventListener('DOMContentLoaded', () => {
    loadWorkouts();
    loadMeals();
});
