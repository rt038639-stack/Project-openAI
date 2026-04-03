import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Product list
const products = [
  { id: 1, name: "iPhone 13", price: 799 },
  { id: 2, name: "Samsung Galaxy S21", price: 499 },
  { id: 3, name: "OnePlus Nord", price: 399 },
];

// ✅ API route
app.post("/recommend", async (req, res) => {
  console.log("Request received:", req.body);

  const { query } = req.body;

  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Return ONLY a valid JSON array of product names from the given list. No explanation.",
          },
          {
            role: "user",
            content: `Products: ${JSON.stringify(products)}. Query: ${query}`,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("AI RAW RESPONSE:", response.data);

    const text = response.data.choices?.[0]?.message?.content || "";

    let names = [];

    try {
      names = JSON.parse(text);
    } catch {
      console.log("Bad AI format:", text);

      // 🔥 fallback logic (if AI fails)
      if (query.toLowerCase().includes("under $500")) {
        return res.json(products.filter((p) => p.price <= 500));
      }

      return res.json(products);
    }

    const filtered = products.filter((p) =>
      names.includes(p.name)
    );

    res.json(filtered);
  } catch (err) {
    console.log("ERROR:", err.message);

    // 🔥 fallback if API fails (429, no credits, etc.)
    if (query.toLowerCase().includes("under $500")) {
      return res.json(products.filter((p) => p.price <= 500));
    }

    return res.json(products);
  }
});

// ✅ Start server
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});