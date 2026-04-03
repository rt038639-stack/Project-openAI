import React, { useState } from "react";
import axios from "axios";

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const products = [
    { id: 1, name: "iPhone 13", price: 799 },
    { id: 2, name: "Samsung Galaxy S21", price: 499 },
    { id: 3, name: "OnePlus Nord", price: 399 },
  ];

  
  const getRecommendation = async () => {
    try {
      const res = await axios.post("http://localhost:5000/recommend", {
        query: query,
      });

      setResults(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div>
      <h1>AI Recommendation</h1>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <button onClick={getRecommendation}>
        Get Recommendation
      </button>

      <ul>
        {results.map((p) => (
          <li key={p.id}>{p.name} - ${p.price}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;