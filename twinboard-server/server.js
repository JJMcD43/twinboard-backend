const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" } // allow frontend (Netlify) to connect
});

const board = { stickies: [] };
let nextId = 1;

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // send current board to new client
  socket.emit("board_state", board);

  // add new sticky note
  socket.on("add_sticky", (data) => {
    const sticky = {
      id: String(nextId++),
      text: data.text || "",
      color: data.color || "#fff475",
      x: data.x || 120,
      y: data.y || 120,
    };
    board.stickies.push(sticky);
    io.emit("sticky_added", sticky);
  });

  // move sticky note
  socket.on("move_sticky", ({ id, x, y }) => {
    const s = board.stickies.find((t) => t.id === id);
    if (!s) return;
    s.x = x;
    s.y = y;
    io.emit("sticky_moved", { id, x, y });
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`TwinBoard backend running on port ${PORT}`);
});
