
const express = require("express");
const path = require("path");
require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 3000;

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
);

const publicPath = path.join(__dirname, "public");

app.use(express.json());
app.use(express.static(publicPath));

app.get("/", (req, res) => {
    res.sendFile(path.join(publicPath, "index.html"));
});

app.get("/api/apod", async (req, res) => {
    try {
        const response = await fetch(
            "https://science.nasa.gov/wp-json/wp/v2/apod-basic"
        );

        if (!response.ok) {
            throw new Error(`NASA API returned status ${response.status}`);
        }

        const data = await response.json();
        const apod = Array.isArray(data) ? data[0] : data;

        if (!apod) {
            throw new Error("No astronomy picture was returned.");
        }

        res.json({
            date: apod.date,
            title: apod.title,
            explanation: apod.explanation,
            url: apod.hdurl || apod.url,
            media_type: apod.media_type,
            copyright: apod.copyright || "NASA"
        });

    } catch (error) {
        console.error("APOD Error:", error.message);

        res.status(500).json({
            error: "Unable to retrieve NASA's picture of the day."
        });
    }
});

app.get("/api/apod/search", async (req, res) => {
    try {
        const date = req.query.date;

        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                error: "Please provide a valid date in YYYY-MM-DD format."
            });
        }

        const response = await fetch(
            `https://science.nasa.gov/wp-json/wp/v2/apod-basic?date=${encodeURIComponent(date)}`
        );

        if (!response.ok) {
            throw new Error(`NASA API returned status ${response.status}`);
        }

        const data = await response.json();

        const apod = Array.isArray(data)
            ? data.find(item => item.date === date) || data[0]
            : data;

        if (!apod || apod.date !== date) {
            return res.status(404).json({
                error: "No astronomy picture found for this date."
            });
        }

        res.json({
            date: apod.date,
            title: apod.title,
            explanation: apod.explanation,
            url: apod.hdurl || apod.url,
            media_type: apod.media_type,
            copyright: apod.copyright || "NASA"
        });

    } catch (error) {
        console.error("APOD Search Error:", error.message);

        res.status(500).json({
            error: "Unable to search NASA astronomy pictures."
        });
    }
});

app.get("/api/favorites", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("favorites")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        res.json(data);

    } catch (error) {
        console.error("Favorites Error:", error.message);

        res.status(500).json({
            error: "Unable to retrieve favorites."
        });
    }
});

app.post("/api/favorites", async (req, res) => {
    try {
        const { title, image_url, explanation, apod_date } = req.body;

        if (!title || !image_url || !apod_date) {
            return res.status(400).json({
                error: "Title, image URL, and date are required."
            });
        }

        const { data, error } = await supabase
            .from("favorites")
            .insert([
                {
                    title,
                    image_url,
                    explanation: explanation || "",
                    apod_date
                }
            ])
            .select()
            .single();

        if (error) {
            throw error;
        }

        res.status(201).json(data);

    } catch (error) {
        console.error("Save Favorite Error:", error.message);

        res.status(500).json({
            error: "Unable to save favorite."
        });
    }
});

app.delete("/api/favorites/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: "Please provide a valid favorite ID."
            });
        }

        const { data, error } = await supabase
            .from("favorites")
            .delete()
            .eq("id", id)
            .select();

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {
            return res.status(404).json({
                error: "Favorite not found."
            });
        }

        res.json({
            message: "Favorite deleted successfully."
        });

    } catch (error) {
        console.error("Delete Favorite Error:", error.message);

        res.status(500).json({
            error: "Unable to delete favorite."
        });
    }
});

app.listen(PORT, () => {
    console.log(`NASA Explorer running at http://localhost:${PORT}`);
});