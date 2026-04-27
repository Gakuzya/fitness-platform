const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Настройка CORS для разрешения кросс-доменных запросов (если фронт на другом порту, но тут они вместе)
app.use(express.json()); // Парсинг JSON в теле запросов (POST, PUT)
app.use(express.static(path.join(__dirname, 'public'))); // Раздача статических файлов из директории public

// In-Memory Database
// Инициируем начальные mock-данные
let workouts = [
    { id: 1, title: 'Утренняя пробежка', duration: 30, calories: 300, date: new Date().toISOString() },
    { id: 2, title: 'Силовая на руки', duration: 45, calories: 250, date: new Date().toISOString() }
];

let meals = [
    { id: 1, name: 'Овсянка с ягодами', type: 'Завтрак', calories: 350, date: new Date().toISOString() },
    { id: 2, name: 'Куриная грудка с рисом', type: 'Обед', calories: 600, date: new Date().toISOString() }
];

// Утилита для генерации уникальных ID
const generateId = (array) => {
    if (array.length === 0) return 1;
    return Math.max(...array.map(item => item.id)) + 1;
};

// ========================
// Тренировки (Workouts) API
// ========================

// GET: Получить все тренировки
app.get('/api/workouts', (req, res) => {
    res.json(workouts);
});

// POST: Добавить новую тренировку
app.post('/api/workouts', (req, res) => {
    const { title, duration, calories } = req.body;
    
    if (!title || !duration || !calories) {
        return res.status(400).json({ error: 'Все поля (title, duration, calories) обязательны!' });
    }

    const newWorkout = {
        id: generateId(workouts),
        title,
        duration: Number(duration),
        calories: Number(calories),
        date: new Date().toISOString()
    };
    
    workouts.push(newWorkout);
    res.status(201).json(newWorkout);
});

// DELETE: Удалить тренировку по ID
app.delete('/api/workouts/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = workouts.length;
    
    workouts = workouts.filter(w => w.id !== id);
    
    if (workouts.length < initialLength) {
        res.json({ message: 'Тренировка успешно удалена' });
    } else {
        res.status(404).json({ error: 'Тренировка не найдена' });
    }
});

// ========================
// Питание (Meals) API
// ========================

// GET: Получить весь дневник питания
app.get('/api/meals', (req, res) => {
    res.json(meals);
});

// POST: Добавить новый прием пищи
app.post('/api/meals', (req, res) => {
    const { name, type, calories } = req.body;
    
    if (!name || !type || !calories) {
        return res.status(400).json({ error: 'Все поля (name, type, calories) обязательны!' });
    }

    const newMeal = {
        id: generateId(meals),
        name,
        type,
        calories: Number(calories),
        date: new Date().toISOString()
    };
    
    meals.push(newMeal);
    res.status(201).json(newMeal);
});

// DELETE: Удалить прием пищи по ID
app.delete('/api/meals/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = meals.length;
    
    meals = meals.filter(m => m.id !== id);
    
    if (meals.length < initialLength) {
        res.json({ message: 'Запись питания успешно удалена' });
    } else {
        res.status(404).json({ error: 'Запись не найдена' });
    }
});

// ========================
// 404 Страница - кастомная обработка
// ========================
// Этот обработчик должен стоять последним, чтобы ловить все необработанные маршруты
app.use((req, res, next) => {
    res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});
