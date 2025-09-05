import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';


dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Currency API (ExchangeRate Host - free)
// World Time API
const TIME_API = "http://api.timezonedb.com/v2.1/get-time-zone";
const TIME_API_KEY = process.env.TIME_API_KEY; // put key in .env

// ✅ Route 1: Currency Conversion
app.get("/convert", async (req, res) => {
  try {
    const { from, to, amount } = req.query;

    if (!from || !to || !amount) {
      return res.status(400).json({ error: "Missing query params (from, to, amount)" });
    }

    const url = `https://api.frankfurter.app/latest?amount=${amount}&from=${from}&to=${to}`;
    console.log("🌍 Fetching:", url);

    const response = await axios.get(url);
    console.log("📦 API Response:", response.data);

    const rate = response.data.rates[to];
    const converted = rate;

    res.json({
      from,
      to,
      amount,
      rate,
      converted,
    });
  } catch (error) {
    console.error("CURRENCY API ERROR:", error.message);
    res.status(500).json({ error: "Currency conversion failed" });
  }
});

// ✅ Route 2: Time for country’s timezone
app.get("/time", async (req, res) => {
  const { timezone } = req.query;

  if (!timezone) {
    return res.status(400).json({ error: "Missing required query param: timezone" });
  }

  try {
    const url = `http://api.timezonedb.com/v2.1/get-time-zone?key=${TIME_API_KEY}&format=json&by=zone&zone=${timezone}`;
    const response = await axios.get(url);

    if (response.data.status !== "OK") {
      return res.status(500).json({ error: "Failed to fetch time", details: response.data.message });
    }

    res.json({
      timezone: response.data.zoneName,
      datetime: response.data.formatted, // clean formatted string (YYYY-MM-DD HH:mm:ss)
      gmtOffset: response.data.gmtOffset,
      abbreviation: response.data.abbreviation,
    });
  } catch (error) {
    console.error("TimeZoneDB API ERROR:", error.message);
    res.status(500).json({ error: "Time fetch failed" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
