import { Router } from "express";
import { authenticatedUserId, requireAuthentication } from "../middleware/auth.js";
import { paginationSchema } from "../lib/pagination.js";
import { FavoriteModel } from "../models/favorite.js";
import { favoriteSlugSchema, saveFavoriteSchema } from "../schemas/api.js";

const router = Router();

router.use(requireAuthentication);

router.get("/", async (request, response) => {
  const userId = authenticatedUserId(response);
  const { limit, offset } = paginationSchema.parse(request.query);
  const [favorites, total] = await Promise.all([
    FavoriteModel.find({ userId }).sort({ createdAt: -1 }).skip(offset).limit(limit).lean().exec(),
    FavoriteModel.countDocuments({ userId }).exec(),
  ]);

  response.json({ data: favorites, pagination: { limit, offset, total } });
});

router.post("/", async (request, response) => {
  const userId = authenticatedUserId(response);
  const favoriteInput = saveFavoriteSchema.parse(request.body);
  const favorite = await FavoriteModel.findOneAndUpdate(
    { userId, slug: favoriteInput.slug },
    { $set: favoriteInput },
    { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).exec();

  response.status(200).json({ data: favorite });
});

router.delete("/:slug", async (request, response) => {
  const userId = authenticatedUserId(response);
  const slug = favoriteSlugSchema.parse(request.params.slug);
  await FavoriteModel.findOneAndDelete({ userId, slug }).exec();
  response.status(204).end();
});

export default router;
