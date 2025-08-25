import express from "express";
import cors from "cors";
import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const DATA_FILE = path.join(__dirname, "anime.json");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  },
});
const upload = multer({ storage });

const readData = () => {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
};
const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};


app.get("/anime", (req, res) => {
  try {
    const data = readData();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatolik berdi" });
  }
});

app.post(
  "/anime",
  upload.fields([
    { name: "img", maxCount: 1 },
    { name: "videos", maxCount: 20 },
  ]),
  (req, res) => {
    try {
      const data = readData();
      const { title, desc, haqida, status } = req.body;

      let imgPath = "";
      if (req.files.img && req.files.img[0]) {
        imgPath = `/uploads/${req.files.img[0].filename}`;
      }

      const video = {};
      if (req.files.videos) {
        req.files.videos.forEach((file, i) => {
          video[`qism${i + 1}`] = `/uploads/${file.filename}`;
        });
      }

      const newAnime = {
        id: Date.now(),
        title: title || "Yangi Anime",
        desc: desc || "",
        haqida: haqida || "Ongoing",   
        status: status || "free",      
        img: imgPath,
        video,
      };

      data.push(newAnime);
      writeData(data);

      res.status(201).json(newAnime);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server xatolik berdi" });
    }
  }
);

app.put(
  "/anime/:id",
  upload.fields([
    { name: "img", maxCount: 1 },
    { name: "videos", maxCount: 20 },
  ]),
  (req, res) => {
    try {
      const data = readData();
      const index = data.findIndex((a) => a.id === parseInt(req.params.id));
      if (index === -1)
        return res.status(404).json({ error: "Anime topilmadi" });

      const { title, desc, haqida, status, removedVideos } = req.body;
      const updated = { ...data[index] };

      if (title) updated.title = title;
      if (desc) updated.desc = desc;
      if (haqida) updated.haqida = haqida;
      if (status) updated.status = status;

      if (req.files.img && req.files.img[0]) {
        if (updated.img) {
          const oldImgPath = path.join(
            __dirname,
            updated.img.replace(/^\//, "")
          );
          if (fs.existsSync(oldImgPath)) fs.unlinkSync(oldImgPath);
        }
        updated.img = `/uploads/${req.files.img[0].filename}`;
      }

      if (removedVideos) {
        const arr = Array.isArray(removedVideos)
          ? removedVideos
          : [removedVideos];
        arr.forEach((key) => {
          if (updated.video && updated.video[key]) {
            const vPath = path.join(
              __dirname,
              updated.video[key].replace(/^\//, "")
            );
            if (fs.existsSync(vPath)) fs.unlinkSync(vPath);
            delete updated.video[key];
          }
        });
      }

      if (!updated.video) updated.video = {};
      if (req.files.videos) {
        req.files.videos.forEach((file) => {
          let nextIndex = 1;
          while (updated.video[`qism${nextIndex}`]) nextIndex++;
          updated.video[`qism${nextIndex}`] = `/uploads/${file.filename}`;
        });
      }

      data[index] = updated;
      writeData(data);

      res.json(updated);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server xatolik berdi" });
    }
  }
);

app.delete("/anime/:id", (req, res) => {
  try {
    const data = readData();
    const index = data.findIndex((a) => a.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ error: "Anime topilmadi" });

    const removed = data.splice(index, 1)[0];

    if (removed.img) {
      const imgPath = path.join(__dirname, removed.img.replace(/^\//, ""));
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    if (removed.video) {
      Object.values(removed.video).forEach((v) => {
        const vPath = path.join(__dirname, v.replace(/^\//, ""));
        if (fs.existsSync(vPath)) fs.unlinkSync(vPath);
      });
    }

    writeData(data);

    res.json({ success: true, removed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatolik berdi" });
  }
});


app.listen(PORT, () =>
  console.log(`✅ Server ishga tushdi: http://localhost:${PORT}`)
);
