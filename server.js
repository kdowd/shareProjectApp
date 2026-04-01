const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const os = require('os');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Track active users (socketId -> nickname)
const users = new Map();

app.use(express.static(path.join(__dirname, 'public')));

// Function to get the local IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

const localIP = getLocalIP();

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join with nickname
    socket.on('join', (nickname) => {
        users.set(socket.id, {
            id: socket.id,
            nickname: nickname,
            joinedAt: new Date().toISOString()
        });
        
        // Broadcast the updated users list to everyone
        io.emit('users-update', Array.from(users.values()));
        console.log(`User joined: ${nickname} (${socket.id})`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
        if (users.has(socket.id)) {
            const nickname = users.get(socket.id).nickname;
            users.delete(socket.id);
            
            // Broadcast the updated users list
            io.emit('users-update', Array.from(users.values()));
            console.log(`User disconnected: ${nickname} (${socket.id})`);
        }
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running!`);
    console.log(`Local Access: http://localhost:${PORT}`);
    console.log(`LAN Access: http://${localIP}:${PORT}`);
});
