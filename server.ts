import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server } from "socket.io";

const port = parseInt(process.env.PORT || "3000", 10);
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer);

  io.on("connection", (socket) => {
    socket.on("join", (roomId: string) => socket.join(roomId));
    socket.on("leave", (roomId: string) => socket.leave(roomId));
    socket.on("message", (data: { roomId?: string; message: unknown }) => {
      if (!data?.roomId) return;
      socket.to(data.roomId).emit("message", data);
      socket.emit("message", data);
    });
  });

  httpServer.listen(port, () => {
    console.log(
      `> Server listening at http://localhost:${port} as ${dev ? "development" : process.env.NODE_ENV}`,
    );
  });
});
