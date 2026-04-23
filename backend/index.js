/***********************************************************************
 * FINAL CLEAN BACKEND (FULLY CORRECTED)
 ***********************************************************************/

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors({
  origin: "*"
}));
app.use(express.json());

/* ================= DATABASE ================= */
mongoose
  .connect("mongodb://127.0.0.1:27017/campus_lostfound_clean")
  .then(() => console.log("✅ Connected to DB"))
  .catch((err) => console.log(err));

mongoose.connection.on("connected", () => {
  console.log("👉 DB NAME:", mongoose.connection.name);
});

/* ================= ROOT ================= */
app.get("/", (req, res) => {
  res.send("Backend Running ✅");
});

/* ================= MODELS ================= */
const User = mongoose.model(
  "User",
  new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
  })
);

const Item = mongoose.model(
  "Item",
  new mongoose.Schema({
    itemName: String,
    description: String,
    type: String,
    location: String,
    date: Date,
    contact: String,
    userId: String,
  })
);

/* ================= AUTH ================= */
const auth = (req, res, next) => {
  const token = req.header("token");

  if (!token) return res.status(401).json("No token");

  try {
    const verified = jwt.verify(token, "secret123");
    req.user = verified;
    next();
  } catch {
    res.status(400).json("Invalid token");
  }
};

/* ================= AUTH ROUTES ================= */

/* REGISTER */
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json("All fields required");

    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json("Email exists");

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({ name, email, password: hashed });
    await user.save();

    res.json("Registered");
  } catch (err) {
    res.status(500).json(err.message);
  }
});

/* LOGIN */
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json("Invalid credentials");

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json("Invalid credentials");

    const token = jwt.sign({ id: user._id }, "secret123");

    res.json({ token });
  } catch (err) {
    res.status(500).json(err.message);
  }
});

/* ================= ITEM ROUTES ================= */

/* ADD ITEM */
app.post("/api/items", auth, async (req, res) => {
  try {
    const item = new Item({ ...req.body, userId: req.user.id });
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json("Error adding item");
  }
});

/* SEARCH (KEEP ABOVE :id ROUTE) */
app.get("/api/items/search", async (req, res) => {
  const name = req.query.name;

  const items = await Item.find({
    itemName: { $regex: name, $options: "i" },
  });

  res.json(items);
});

/* GET ALL */
app.get("/api/items", async (req, res) => {
  const items = await Item.find();
  res.json(items);
});

/* GET BY ID */
app.get("/api/items/:id", async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json("Item not found");
    res.json(item);
  } catch {
    res.status(500).json("Invalid ID");
  }
});

/* UPDATE ITEM */
app.put("/api/items/:id", auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json("Item not found");

    // OPTIONAL: owner check
    if (item.userId !== req.user.id)
      return res.status(403).json("Not allowed");

    const updated = await Item.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);
  } catch {
    res.status(500).json("Invalid ID");
  }
});

/* DELETE ITEM */
app.delete("/api/items/:id", auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json("Item not found");

    if (item.userId !== req.user.id)
      return res.status(403).json("Not allowed");

    await Item.findByIdAndDelete(req.params.id);

    res.json("Deleted");
  } catch {
    res.status(500).json("Invalid ID");
  }
});

/* ================= SERVER ================= */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("🚀 Server running on port " + PORT);
});