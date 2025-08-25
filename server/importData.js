import express from "express";
import Anime from "../models/Anime.js";

const router = express.Router();

// Barcha anime olish
router.get("/", async (req, res) => {
  try {
    const animes = await Anime.find();
    res.json(animes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bitta anime olish (id bo‘yicha)
router.get("/:id", async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.id);
    if (!anime) return res.status(404).json({ message: "Topilmadi" });
    res.json(anime);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
