import { Router, type IRouter } from "express";
import { db, catalogueTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";
import {
  ListCatalogueResponse,
  ListCatalogueQueryParams,
  GetCatalogueItemParams,
  GetCatalogueItemResponse,
  GetCatalogueStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/catalogue/stats", async (_req, res): Promise<void> => {
  const items = await db.select().from(catalogueTable);
  const total = items.length;
  const anime = items.filter((i) => i.type === "anime").length;
  const series = items.filter((i) => i.type === "series").length;
  const film = items.filter((i) => i.type === "film").length;
  res.json(GetCatalogueStatsResponse.parse({ total, anime, series, film }));
});

router.get("/catalogue", async (req, res): Promise<void> => {
  const queryParsed = ListCatalogueQueryParams.safeParse(req.query);
  if (!queryParsed.success) {
    res.status(400).json({ error: queryParsed.error.message });
    return;
  }

  const { type, search } = queryParsed.data;

  let items = await db.select().from(catalogueTable);

  if (type) {
    items = items.filter((i) => i.type === type);
  }

  if (search) {
    const q = search.toLowerCase();
    items = items.filter((i) => i.title.toLowerCase().includes(q));
  }

  res.json(ListCatalogueResponse.parse(items));
});

router.get("/catalogue/:id", async (req, res): Promise<void> => {
  const params = GetCatalogueItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db
    .select()
    .from(catalogueTable)
    .where(eq(catalogueTable.id, params.data.id));

  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.json(GetCatalogueItemResponse.parse(item));
});

export default router;
