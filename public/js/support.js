document.addEventListener('DOMContentLoaded', () => {
    const supportForm = document.getElementById('support-form');
    if (supportForm) {
        supportForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const message = document.getElementById('support-message').value;
            const token = localStorage.getItem('token') || '';

            try {
                const response = await fetch('/api/support', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` // может быть пустым, если гость
                    },
                    body: JSON.stringify({ message })
                });

                if (response.ok) {
                    alert('Ваше сообщение отправлено в поддержку!');
                    document.getElementById('support-message').value = '';
                } else {
                    alert('Ошибка при отправке');
                }
            } catch (e) {
                console.error(e);
                alert('Произошла ошибка связи с сервером');
            }
        });
    }
});
