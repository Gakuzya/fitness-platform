const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDB } = require('./config/database');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Подключаем все API маршруты
app.use('/api', apiRoutes);

// Запуск БД и сервера
getDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Экосистема работает на http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Ошибка инициализации БД:', err);
});

// Роут для кастомной фитнес-404 страницы
app.use((req, res, next) => {
    res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});
