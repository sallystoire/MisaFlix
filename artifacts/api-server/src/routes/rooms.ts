import { Router, type IRouter } from "express";
import { db, roomsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListRoomsResponse,
  CreateRoomBody,
  CreateRoomResponse,
  GetRoomParams,
  GetRoomResponse,
  DeleteRoomParams,
  GetRoomsStatsResponse,
} from "@workspace/api-zod";
import { randomBytes } from "crypto";

const router: IRouter = Router();

// Generate a short unique room code
function generateCode(): string {
  return randomBytes(3).toString("hex").toUpperCase();
}

router.get("/rooms/stats", async (req, res): Promise<void> => {
  const rooms = await db.select().from(roomsTable);
  const totalActive = rooms.length;
  const totalViewers = rooms.reduce((sum, r) => sum + r.viewerCount, 0);
  res.json(GetRoomsStatsResponse.parse({ totalActive, totalViewers }));
});

router.get("/rooms", async (_req, res): Promise<void> => {
  const rooms = await db.select().from(roomsTable).orderBy(desc(roomsTable.createdAt));
  res.json(ListRoomsResponse.parse(rooms));
});

router.post("/rooms", async (req, res): Promise<void> => {
  const parsed = CreateRoomBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const code = generateCode();
  const [room] = await db
    .insert(roomsTable)
    .values({ ...parsed.data, code, viewerCount: 0 })
    .returning();

  res.status(201).json(CreateRoomResponse.parse(room));
});

router.get("/rooms/:code", async (req, res): Promise<void> => {
  const params = GetRoomParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [room] = await db
    .select()
    .from(roomsTable)
    .where(eq(roomsTable.code, params.data.code));

  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  res.json(GetRoomResponse.parse(room));
});

router.delete("/rooms/:code", async (req, res): Promise<void> => {
  const params = DeleteRoomParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(roomsTable).where(eq(roomsTable.code, params.data.code));
  res.sendStatus(204);
});

export default router;
