import { Server as SocketIOServer } from "socket.io";
import { type Server as HttpServer } from "http";
import { db, roomsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { logger } from "./logger";

export function setupSocketIO(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    path: "/api/socket.io",
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    logger.info({ socketId: socket.id }, "Client connected");

    socket.on("join-room", async ({ roomCode, userName }: { roomCode: string; userName: string }) => {
      socket.join(roomCode);
      logger.info({ roomCode, userName }, "User joined room");

      // Increment viewer count
      try {
        await db
          .update(roomsTable)
          .set({ viewerCount: sql`${roomsTable.viewerCount} + 1` })
          .where(eq(roomsTable.code, roomCode));

        const [room] = await db
          .select()
          .from(roomsTable)
          .where(eq(roomsTable.code, roomCode));

        if (room) {
          io.to(roomCode).emit("viewer-count", { count: room.viewerCount });
        }
      } catch (err) {
        logger.error({ err }, "Failed to update viewer count on join");
      }

      socket.to(roomCode).emit("user-joined", { userName });
    });

    socket.on("leave-room", async ({ roomCode, userName }: { roomCode: string; userName: string }) => {
      socket.leave(roomCode);
      logger.info({ roomCode, userName }, "User left room");

      try {
        await db
          .update(roomsTable)
          .set({ viewerCount: sql`GREATEST(${roomsTable.viewerCount} - 1, 0)` })
          .where(eq(roomsTable.code, roomCode));

        const [room] = await db
          .select()
          .from(roomsTable)
          .where(eq(roomsTable.code, roomCode));

        if (room) {
          io.to(roomCode).emit("viewer-count", { count: room.viewerCount });
        }
      } catch (err) {
        logger.error({ err }, "Failed to update viewer count on leave");
      }

      socket.to(roomCode).emit("user-left", { userName });
    });

    socket.on("chat-message", ({ roomCode, userName, message, timestamp }: {
      roomCode: string;
      userName: string;
      message: string;
      timestamp: string;
    }) => {
      io.to(roomCode).emit("chat-message", { userName, message, timestamp });
    });

    socket.on("video-sync", ({ roomCode, event, currentTime }: {
      roomCode: string;
      event: "play" | "pause" | "seek";
      currentTime: number;
    }) => {
      socket.to(roomCode).emit("video-sync", { event, currentTime });
    });

    socket.on("disconnect", () => {
      logger.info({ socketId: socket.id }, "Client disconnected");
    });
  });

  return io;
}
