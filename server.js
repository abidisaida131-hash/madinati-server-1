const http = require("http");
const { WebSocketServer } = require("ws");
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("OPEN CITY server OK");
});
const wss = new WebSocketServer({ server });
const rooms = new Map();
wss.on("connection", ws => {
  ws.on("message", data => {
    let m; try { m = JSON.parse(data); } catch (e) { return; }
    if (m.type === "join") {
      ws.room = String(m.room || ""); ws.id = m.id;
      if (!rooms.has(ws.room)) rooms.set(ws.room, new Set());
      rooms.get(ws.room).add(ws);
      ws.send(JSON.stringify({ type: "joined", room: ws.room, players: rooms.get(ws.room).size }));
    }
    if (ws.room && rooms.has(ws.room)) {
      for (const c of rooms.get(ws.room)) {
        if (c !== ws && c.readyState === 1) c.send(JSON.stringify(m));
      }
    }
  });
  ws.on("close", () => {
    if (ws.room && rooms.has(ws.room)) {
      rooms.get(ws.room).delete(ws);
      for (const c of rooms.get(ws.room)) {
        if (c.readyState === 1) c.send(JSON.stringify({ type: "leave", id: ws.id }));
      }
    }
  });
});
server.listen(process.env.PORT || 3000, () => console.log("OPEN CITY server running"));
