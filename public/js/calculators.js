document.addEventListener('DOMContentLoaded', () => {
    const calcForm = document.getElementById('calc-form');
    if (!calcForm) return;

    calcForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const weight = parseFloat(document.getElementById('calc-weight').value);
        const height = parseFloat(document.getElementById('calc-height').value);
        const age = parseFloat(document.getElementById('calc-age').value);
        const gender = document.getElementById('calc-gender').value;

        // Расчет ИМТ (BMI)
        const heightM = height / 100;
        const bmi = (weight / (heightM * heightM)).toFixed(1);

        // Расчет Формулы Миффлина-Сан Жеора (BMR)
        let bmr = (10 * weight) + (6.25 * height) - (5 * age);
        bmr = gender === 'male' ? bmr + 5 : bmr - 161;

        // Показ результатов
        document.getElementById('bmi-result').textContent = bmi;
        document.getElementById('bmr-result').textContent = Math.round(bmr) + ' ккал/день';

        // Отправка веса на бекенд для графика и начисления XP
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const response = await fetch('/api/weight', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ weight })
                });
                if (response.ok) {
                    const data = await response.json();
                    if (data.xp_info) {
                        alert(`Сохранено в профиль! Вы получили XP. Текущий ранг: ${data.xp_info.rank}`);
                        // Если график инициализирован - перерисуем
                        if (typeof renderWeightChart === 'function') renderWeightChart();
                    }
                }
            } catch (e) {
                console.error('Ошибка сохранения веса:', e);
            }
        }
    });
});
