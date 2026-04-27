document.addEventListener('DOMContentLoaded', () => {
    const waterBtn = document.getElementById('add-water-btn');
    const waterFill = document.getElementById('water-fill');
    const waterCount = document.getElementById('water-count');
    
    if (!waterBtn || !waterFill || !waterCount) return;

    let currentGlasses = 0;
    const maxGlasses = 8; // дневная норма

    waterBtn.addEventListener('click', () => {
        if (currentGlasses < maxGlasses) {
            currentGlasses++;
            const percentage = (currentGlasses / maxGlasses) * 100;
            waterFill.style.height = `${percentage}%`;
            waterCount.textContent = `${currentGlasses} / ${maxGlasses}`;
        } else {
            alert('Дневная норма воды выполнена! Отличная работа!');
        }
    });
});
