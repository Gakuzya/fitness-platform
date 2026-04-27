async function loadForumPosts() {
    const forumList = document.getElementById('forum-posts-list');
    if (!forumList) return;

    try {
        const response = await fetch('/api/forum');
        const posts = await response.json();
        
        forumList.innerHTML = '';
        if (posts.length === 0) {
            forumList.innerHTML = '<div class="empty-state">Нет постов. Будьте первым!</div>';
            return;
        }

        posts.forEach(post => {
            const date = new Date(post.date).toLocaleString('ru-RU');
            const div = document.createElement('div');
            div.className = 'data-card glass';
            div.style.flexDirection = 'column';
            div.style.alignItems = 'flex-start';

            // HTML Комментариев
            let commentsHtml = '';
            if (post.comments && post.comments.length > 0) {
                commentsHtml = post.comments.map(c => `
                    <div class="forum-comment" style="margin-top: 10px; padding-left: 15px; border-left: 2px solid var(--border-color); font-size: 0.9rem;">
                        <strong>${c.user_name} <span class="badge blue" style="font-size:0.7rem">${c.rank}</span>:</strong> ${c.content}
                    </div>
                `).join('');
            }

            div.innerHTML = `
                <div class="card-info" style="width: 100%;">
                    <h3>${post.user_name} <span class="badge" style="font-size:0.7rem; margin-left: 10px;">${post.rank}</span></h3>
                    <p style="margin-top: 0.5rem;">${post.content}</p>
                    
                    <div class="card-meta" style="margin-top: 1rem; display: flex; gap: 1rem; align-items: center;">
                        <span class="badge">${date}</span>
                        <button class="btn-like" data-id="${post.id}">❤️ <span id="likes-count-${post.id}">${post.likes}</span></button>
                        <button class="btn-reply" onclick="toggleReplyForm(${post.id})">Ответить</button>
                    </div>

                    ${commentsHtml ? `<div class="comments-section" style="margin-top: 10px; background: rgba(0,0,0,0.1); padding: 10px; border-radius: 8px;">${commentsHtml}</div>` : ''}

                    <div id="reply-form-${post.id}" style="display: none; margin-top: 10px; width: 100%;">
                        <input type="text" id="reply-input-${post.id}" placeholder="Написать комментарий..." style="width: 100%; padding: 0.5rem; background: var(--bg-color); color: var(--text-primary); border: 1px solid var(--border-color); border-radius: 4px;">
                        <button class="btn btn-primary" onclick="submitReply(${post.id})" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; margin-top: 5px;">Отправить</button>
                    </div>
                </div>
            `;
            forumList.appendChild(div);
        });

        // Навешиваем обработчики на лайки
        document.querySelectorAll('.btn-like').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const postId = e.currentTarget.getAttribute('data-id');
                const token = localStorage.getItem('token');
                if (!token) { alert('Авторизуйтесь!'); return; }

                try {
                    const res = await fetch(`/api/forum/${postId}/like`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (res.ok) {
                        const countEl = document.getElementById(`likes-count-${postId}`);
                        countEl.textContent = parseInt(countEl.textContent) + 1;
                    }
                } catch (err) {}
            });
        });

    } catch (e) {
        forumList.innerHTML = '<div class="empty-state" style="color:var(--danger-color)">Ошибка загрузки форума</div>';
    }
}

function toggleReplyForm(postId) {
    const form = document.getElementById(`reply-form-${postId}`);
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

async function submitReply(postId) {
    const input = document.getElementById(`reply-input-${postId}`);
    const content = input.value;
    const token = localStorage.getItem('token');
    
    if (!token) { alert('Авторизуйтесь!'); return; }
    if (!content) return;

    try {
        const res = await fetch(`/api/forum/${postId}/comment`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ content })
        });
        if (res.ok) {
            input.value = '';
            loadForumPosts();
        }
    } catch (err) {}
}

document.addEventListener('DOMContentLoaded', () => {
    loadForumPosts();

    const forumForm = document.getElementById('forum-form');
    if (forumForm) {
        forumForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const token = localStorage.getItem('token');
            if (!token) { alert('Авторизуйтесь!'); return; }

            const input = document.getElementById('forum-input');
            const content = input.value;

            try {
                const response = await fetch('/api/forum', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ content })
                });

                if (response.ok) {
                    const data = await response.json();
                    input.value = '';
                    if (data.xp_info) alert(`+XP! Текущий ранг: ${data.xp_info.rank}`);
                    loadForumPosts();
                }
            } catch (e) {}
        });
    }
});
