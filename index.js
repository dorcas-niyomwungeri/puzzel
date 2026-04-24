const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")
const dotenv = require("dotenv")
const path = require("path")

// FORCE LOAD .env FROM CORRECT LOCATION
dotenv.config({ path: path.join(__dirname, ".env") })

const app = express()

app.use(cors())
app.use(express.json())

// DEBUG CHECK (VERY IMPORTANT)
console.log("MONGO URI:", process.env.MONGO_URI)

// CONNECT TO MONGODB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("Mongo error:", err))

// SCORE MODEL
const scoreSchema = new mongoose.Schema({
  playerName: String,
  time: Number,
  moves: Number,
  difficulty: String,
  score: Number,
  createdAt: { type: Date, default: Date.now }
})

const Score = mongoose.model("Score", scoreSchema)

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("Server is running 🚀")
})

// SAVE SCORE
app.post("/api/scores", async (req, res) => {
  const { playerName, time, moves, difficulty } = req.body

  const scoreValue = 10000 - (time * 10 + moves * 5)

  const newScore = await Score.create({
    playerName,
    time,
    moves,
    difficulty,
    score: scoreValue
  })

  res.json(newScore)
})

// GET LEADERBOARD (TOP 10)
app.get("/api/scores", async (req, res) => {
  const scores = await Score.find()
    .sort({ score: -1 })
    .limit(10)

  res.json(scores)
})

// START SERVER
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log("Server running on port " + PORT)
})