// Run:  npm install  &&  npm start   →  http://localhost:3000
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Wedding details served as JSON (handy if you later build an RSVP page)
const wedding = {
  couple: ["Jilcy Jose", "Anu Poulose"],
  events: [
    { name: "Betrothal", date: "2026-12-26T11:30:00+05:30", venue: "Holy Family Church, Mankuzhy" },
    { name: "Marriage", date: "2026-12-31T10:30:00+05:30", venue: "Our Lady of Dolours Syro-Malabar Church, Kaippattoor" }
  ]
};

app.get("/api/wedding", (req, res) => res.json(wedding));
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => console.log(`Invitation running at http://localhost:${PORT}`));
