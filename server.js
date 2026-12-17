const http = require("http");
const rooms = new Map();
const server = http.createServer((req, res) => {
  res.writeHead(200, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  if (req.method === "OPTIONS") return res.end("{}");
  if (req.url === "/api/state" && req.method === "POST") {
    let body = "";
    req.on("data", c => body += c);
    req.on("end", () => {
      let m = {}; try { m = JSON.parse(body); } catch (e) {}
      const room = String(m.room || "");
      if (!rooms.has(room)) rooms.set(room, new Map());
      const players = rooms.get(room);
      m.t = Date.now();
      players.set(m.id, m);
      for (const [id, p] of players) if (Date.now() - p.t > 6000) players.delete(id);
      const others = [...players.values()].filter(p => p.id !== m.id);
      res.end(JSON.stringify({ ok: true, players: others }));
    });
    return;
  }
  res.end(JSON.stringify({ ok: true, msg: "OPEN CITY server OK" }));
});
server.listen(process.env.PORT || 3000, () => console.log("OPEN CITY server running"));
