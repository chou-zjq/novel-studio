import { createConnection } from "net";

const check = (port) => new Promise((resolve) => {
  const sock = createConnection({ port, host: "localhost" });
  sock.on("connect", () => { sock.end(); resolve(true); });
  sock.on("error", () => resolve(false));
  sock.setTimeout(1000, () => { sock.destroy(); resolve(false); });
});

const r1 = await check(51214);
const r2 = await check(3000);
console.log(`Port 51214 (DB): ${r1 ? "OPEN" : "CLOSED"}`);
console.log(`Port 3000  (Web): ${r2 ? "OPEN" : "CLOSED"}`);
