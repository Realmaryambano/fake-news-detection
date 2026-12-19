import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function App() {
  const [text, setText] = useState("");
  const [model, setModel] = useState("bilstm");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  function change(value) {
    setText(value);
    setResult(null);
    setError("");
  }

  async function check() {
    if (words < 5) return setError("Enter at least 5 words.");
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`${API}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, model }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(e instanceof TypeError ? "Cannot reach the server. Check that the backend is running." : e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header>
        <h1>Fake News Detector</h1>
        <p>Paste a headline or article to see how a machine learning model classifies it.</p>
      </header>
      <main>
        <section className="panel">
          <label htmlFor="news">News text</label>
          <textarea id="news" rows="10" value={text} disabled={loading}
            onChange={(e) => change(e.target.value)} placeholder="Paste English news here" />
          <p>
            <label htmlFor="model">Model </label>
            <select id="model" value={model} disabled={loading}
              onChange={(e) => { setModel(e.target.value); setResult(null); setError(""); }}>
              <option value="bilstm">Deep learning (BiLSTM)</option>
              <option value="logistic">Logistic Regression</option>
            </select>
          </p>
          <div className="row">
            <span>{words} words</span>
            <button className="secondary" onClick={() => change("")} disabled={!text || loading}>Clear</button>
            <button onClick={check} disabled={loading}>{loading ? "Checking…" : "Check news"}</button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
        </section>

        {result && (
          <section className={`panel result ${result.label.toLowerCase()}`} aria-live="polite">
            <h2>{result.label} news</h2>
            <p>Model confidence: <strong>{result.confidence}%</strong></p>
            <div className="meter"><div style={{ width: `${result.confidence}%` }} /></div>
          </section>
        )}

        <p className="note">
          This model judges writing patterns, not facts. It was trained on English news, mostly US
          politics from 2016–2017. Always verify with trusted sources.
        </p>
      </main>
    </>
  );
}
