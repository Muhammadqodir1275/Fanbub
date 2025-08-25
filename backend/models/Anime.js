import mongoose from "mongoose";

const animeSchema = new mongoose.Schema({
    title: String,
    desc: String,
    haqida: String,
    img: String,
    video: {
        qism1: String,
        qism2: String
    }

});

export default mongoose.model("Anime", animeSchema);
