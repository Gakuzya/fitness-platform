let weightChartInstance = null;

async function renderWeightChart() {
    const canvas = document.getElementById('weight-chart');
    if (!canvas) return;
    
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch('/api/weight', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const history = await response.json();
        
        if (history.length === 0) return; // Нет данных для графика

        const labels = history.map(item => new Date(item.date).toLocaleDateString('ru-RU'));
        const dataNodes = history.map(item => item.weight);

        const ctx = canvas.getContext('2d');

        if (weightChartInstance) {
            weightChartInstance.destroy();
        }

        weightChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Динамика веса (кг)',
                    data: dataNodes,
                    borderColor: '#00f0ff',
                    backgroundColor: 'rgba(0, 240, 255, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: { color: '#94a3b8' }
                    }
                },
                scales: {
                    x: { ticks: { color: '#94a3b8' } },
                    y: { ticks: { color: '#94a3b8' } }
                }
            }
        });
    } catch (e) {
        console.error('Ошибка графика:', e);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Ждем, чтобы Chart.js успел подгрузиться
    setTimeout(renderWeightChart, 500);
});
