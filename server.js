const http = require("http");
const fs = require("fs");
const rooms = new Map();
const server = http.createServer((req, res) => {
  if (req.url === "/api/state") {
    res.writeHead(200, {"Content-Type":"application/json","Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"});
    if (req.method === "OPTIONS") return res.end("{}");
    let body = "";
    req.on("data", c => body += c);
    req.on("end", () => {
      let m = {}; try { m = JSON.parse(body); } catch(e) {}
      const room = String(m.room || "");
      if (!rooms.has(room)) rooms.set(room, new Map());
      const players = rooms.get(room);
      m.t = Date.now(); players.set(m.id, m);
      for (const [id,p] of players) if (Date.now()-p.t > 6000) players.delete(id);
      res.end(JSON.stringify({ok:true, players:[...players.values()].filter(p=>p.id!==m.id)}));
    });
    return;
  }
  if (fs.existsSync("index.html")) {
    res.writeHead(200, {"Content-Type":"text/html; charset=utf-8"});
    return res.end(fs.readFileSync("index.html"));
  }
  res.writeHead(200, {"Content-Type":"application/json"});
  res.end(JSON.stringify({ok:true,msg:"OPEN CITY server OK - mazal ma kaynach index.html"}));
});
server.listen(process.env.PORT || 3000);
