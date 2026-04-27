const express = require('express');
const { AuthController } = require('../controllers/authController');
const ForumController = require('../controllers/forumController');
const DataController = require('../controllers/dataController');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../controllers/authController');

const router = express.Router();

// Middleware аутентификации
function authUser(req, res, next) {
    const header = req.headers['authorization'];
    const token = header && header.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Нет токена' });
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Неверный токен' });
        req.user = user;
        next();
    });
}

// Middleware админа
function authAdmin(req, res, next) {
    authUser(req, res, () => {
        if (req.user.role !== 'admin') return res.status(403).json({ error: 'Только для админов' });
        next();
    });
}

// Auth
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.get('/user', authUser, AuthController.getUser);
router.put('/user', authUser, AuthController.updateProfile);
router.delete('/user', authUser, AuthController.deleteProfile);

// Forum
router.get('/forum', ForumController.getPosts);
router.post('/forum', authUser, ForumController.createPost);
router.post('/forum/:postId/like', authUser, ForumController.likePost);
router.post('/forum/:postId/comment', authUser, ForumController.addComment);

// Data & Search
router.get('/search', DataController.search);
router.get('/tips', DataController.getTips);

// Calculators / Weight
router.post('/weight', authUser, DataController.addWeight);
router.get('/weight', authUser, DataController.getWeightInfo);

// Дневники (Workouts & Meals)
router.get('/workouts', authUser, DataController.getWorkouts);
router.post('/workouts', authUser, DataController.addWorkout);
router.delete('/workouts/:id', authUser, DataController.deleteWorkout);

router.get('/meals', authUser, DataController.getMeals);
router.post('/meals', authUser, DataController.addMeal);
router.delete('/meals/:id', authUser, DataController.deleteMeal);

// Admin
router.get('/admin/users', authAdmin, AuthController.getAllUsers);
router.post('/admin/role', authAdmin, AuthController.toggleRole);

module.exports = router;
