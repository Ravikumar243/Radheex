// -----------PRODUCTION--------------------
import { io } from "socket.io-client";

const SOCKET_URL = "https://allpanelex.site";
const SOCKET_PATH = "/sport/socket.io";

export const socket = io(SOCKET_URL, {
    path: SOCKET_PATH,
    transports: ["polling", "websocket"],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
});

socket.on("connect", () => {
    console.log("Socket connected successfully");
});

socket.on("disconnect", (reason) => {
    console.log("Socket disconnected:", reason);
});

socket.on("connect_error", (error) => {
    console.log("Socket connection error:", error);
});

// -----------UAT--------------------
// import { io } from "socket.io-client";

// const SOCKET_URL = "http://72.61.239.7:6001";

// // Persistent socket for user session (getUserDetails / getById)
// export const socket = io(SOCKET_URL, {
//     transports: ["websocket", "polling"],
//     autoConnect: true,
//     reconnection: true,
//     reconnectionAttempts: Infinity,
//     reconnectionDelay: 1000,
// });

// socket.on("connect", () => {
//     console.log("User socket connected:", socket.id);
// });

// socket.on("disconnect", (reason) => {
//     console.log("User socket disconnected:", reason);
// });

// socket.on("connect_error", (error) => {
//     console.log("User socket connection error:", error);
// });


// Dedicated socket for game data (getGamePrivateRecords / gamedataPrivate)
// Connects only on game details/screens and disconnects on exit
export const gameSocket = io(SOCKET_URL, {
    path: SOCKET_PATH,
    transports: ["polling", "websocket"],
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
});

export const connectSocket = () => {
    if (!gameSocket.connected) {
        console.log("Connecting game socket to:", SOCKET_URL);
        gameSocket.connect();
    }
};

export const disconnectSocket = () => {
    if (gameSocket.connected || gameSocket.connecting) {
        console.log("Disconnecting game socket");
        gameSocket.disconnect();
    }
};

gameSocket.on("connect", () => {
    console.log("Game socket connected successfully:", gameSocket.id);
});

gameSocket.on("disconnect", (reason) => {
    console.log("Game socket disconnected:", reason);
});

gameSocket.on("connect_error", (error) => {
    console.log("Game socket connection error:", error);
});