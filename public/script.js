const socket = io();

// DOM Elements
const joinScreen = document.getElementById('join-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const joinForm = document.getElementById('join-form');
const nicknameInput = document.getElementById('nickname');
const usersGrid = document.getElementById('users-grid');
const userCountBadge = document.getElementById('user-count-badge');
const myNicknameStatus = document.getElementById('my-nickname');

let currentNickname = '';

// Handle Join Form Submission
joinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nickname = nicknameInput.value.trim();
    if (nickname) {
        currentNickname = nickname;
        socket.emit('join', nickname);
        
        // Switch screens
        joinScreen.classList.remove('active');
        dashboardScreen.classList.add('active');
        myNicknameStatus.textContent = `Joined as: ${nickname}`;
    }
});

// Listen for Users Update
socket.on('users-update', (users) => {
    renderUsers(users);
    userCountBadge.textContent = `${users.length} online`;
});

// Render User Cards
function renderUsers(users) {
    usersGrid.innerHTML = '';
    
    users.forEach(user => {
        const initials = getInitials(user.nickname);
        const card = document.createElement('div');
        card.className = 'user-card glass';
        
        // Highlight current user
        if (user.id === socket.id) {
            card.style.borderColor = 'var(--accent-color)';
        }

        card.innerHTML = `
            <div class="avatar">${initials}</div>
            <div class="user-info">
                <span class="nickname">${user.nickname} ${user.id === socket.id ? '(You)' : ''}</span>
                <span class="status">
                    <span class="pulse" style="width: 8px; height: 8px;"></span>
                    Online
                </span>
            </div>
        `;
        usersGrid.appendChild(card);
    });
}

// Helper: Get Initials from Nickname
function getInitials(name) {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
}

// Handle socket errors or disconnection
socket.on('disconnect', () => {
    console.log('Disconnected from server');
});

socket.on('connect_error', (error) => {
    console.error('Connection Error:', error);
});
