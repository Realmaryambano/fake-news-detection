
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const navigation = [
  { id: "dashboard", icon: "▦", label: "Overview" },
  { id: "detect", icon: "⌕", label: "Analyse news" },
  { id: "history", icon: "◷", label: "Analysis history" },
  { id: "models", icon: "⌘", label: "Model performance" },
  { id: "explain", icon: "◎", label: "How it works" },
];

function StatCard({ label, value, detail, icon }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="section-title">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [text, setText] = useState("");
  const [model, setModel] = useState("bilstm");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiStatus, setApiStatus] = useState("Checking");

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  useEffect(() => {
    async function checkApi() {
      try {
        const response = await fetch(`${API}/api/status`);
        if (!response.ok) throw new Error("API unavailable");
        const data = await response.json();
        setApiStatus(data.status === "ok" ? "Online" : "Unavailable");
      } catch {
        setApiStatus("Offline");
      }
    }

    checkApi();
  }, []);

  const pageTitle =
    navigation.find((item) => item.id === page)?.label || "Overview";

  function goTo(target) {
    setPage(target);
    setError("");
  }

  async function analyseNews() {
    if (wordCount < 5) {
      setError("Please enter at least 5 words before analysing.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, model }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "The analysis could not be completed.");
      }

      setResult(data);

      const record = {
        id: Date.now(),
        text,
        label: data.label,
        confidence: data.confidence,
        model,
        date: new Date().toLocaleString(),
      };

      setHistory((previous) => [record, ...previous]);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot reach the backend. Make sure Flask is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  function printReport(record) {
    if (!record) return;

    const escapeHtml = (value) =>
      String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]);

    const reportWindow = window.open("", "_blank");

    if (!reportWindow) {
      setError("Please allow pop-ups to print the report.");
      return;
    }

    reportWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Fake News Detection AI - Analysis Report</title>
          <style>
            body { font-family: Arial, sans-serif; color: #202a28; padding: 42px; line-height: 1.6; }
            h1 { color: #203d34; margin-bottom: 4px; }
            .subtitle { color: #68756f; margin-bottom: 32px; }
            .item { border-bottom: 1px solid #ddd; padding: 14px 0; }
            .label { color: #69756f; font-size: 12px; text-transform: uppercase; }
            .value { font-size: 17px; font-weight: bold; }
            .article { white-space: pre-wrap; overflow-wrap: anywhere; }
            .note { margin-top: 32px; font-size: 12px; color: #68756f; }
          </style>
        </head>
        <body>
          <h1>Fake News Detection AI</h1>
          <div class="subtitle">News classification report</div>
          <div class="item"><div class="label">Classification</div><div class="value">${escapeHtml(record.label)}</div></div>
          <div class="item"><div class="label">Model confidence</div><div class="value">${escapeHtml(record.confidence)}%</div></div>
          <div class="item"><div class="label">Model used</div><div class="value">${escapeHtml(record.model)}</div></div>
          <div class="item"><div class="label">Date</div><div class="value">${escapeHtml(record.date || new Date().toLocaleString())}</div></div>
          <div class="item"><div class="label">Submitted news text</div><p class="article">${escapeHtml(record.text)}</p></div>
          <p class="note">This is an automated text classification. It does not independently verify the factual accuracy of the submitted news.</p>
        </body>
      </html>
    `);

    reportWindow.document.close();
    reportWindow.focus();
    reportWindow.print();
  }

  function Sidebar() {
    return (
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">F<span>N</span></div>
          <div className="brand-copy">
            <strong>Fake News</strong>
            <span>DETECTION AI</span>
          </div>
        </div>

        <div className="sidebar-label">INTELLIGENCE</div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-link ${page === item.id ? "selected" : ""}`}
              onClick={() => goTo(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {page === item.id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-label">SYSTEM STATUS</div>
          <div className="system-status">
            <span className={`status-light ${apiStatus === "Online" ? "online" : ""}`} />
            <span>Backend {apiStatus}</span>
          </div>
          <div className="sidebar-footnote">Machine Learning Research Project</div>
        </div>
      </aside>
    );
  }

  function Topbar() {
    return (
      <header className="topbar">
        <div>
          <div className="breadcrumb">FAKE NEWS DETECTION AI / {pageTitle.toUpperCase()}</div>
          <h1>{pageTitle}</h1>
        </div>
        <div className="topbar-meta">
          <span className="live-indicator">
            <span /> ANALYSIS ENVIRONMENT
          </span>
          <div className="user-mark">AI</div>
        </div>
      </header>
    );
  }

  function Dashboard() {
    return (
      <>
        <section className="hero-panel">
          <div className="hero-content">
            <span className="eyebrow">NEWS INTELLIGENCE PLATFORM</span>
            <h2>Look beyond the headline.</h2>
            <p>
              Analyse news content using machine learning and deep learning
              models. Explore predictions, compare approaches, and examine
              the patterns behind automated classification.
            </p>
            <button className="button button-primary" onClick={() => goTo("detect")}>
              Start an analysis <span>↗</span>
            </button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit-core">FN</div>
            <span className="orbit-caption">TEXT / SIGNAL / ANALYSIS</span>
          </div>
          <div className="hero-index">01 — 05</div>
        </section>

        <div className="section-heading-row">
          <div>
            <span className="eyebrow">LIVE WORKSPACE</span>
            <h3>System overview</h3>
          </div>
          <span className="muted-label">SESSION METRICS</span>
        </div>

        <div className="stats-grid">
          <StatCard
            label="Analyses performed"
            value={history.length}
            detail="Current browser session"
            icon="◷"
          />
          <StatCard
            label="Deep learning accuracy"
            value="97.39%"
            detail="BiLSTM · full article test"
            icon="↗"
          />
          <StatCard
            label="Headline accuracy"
            value="94.33%"
            detail="BiLSTM · headline test"
            icon="⌁"
          />
          <StatCard
            label="Available classifiers"
            value="02"
            detail="Machine learning models"
            icon="⌘"
          />
        </div>

        <div className="dashboard-columns">
          <section className="surface-card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">CLASSIFICATION ENGINES</span>
                <h3>Available models</h3>
              </div>
              <span className="count-tag">02 MODELS</span>
            </div>

            <div className="engine-row">
              <div className="engine-icon">LR</div>
              <div className="engine-copy">
                <strong>Logistic Regression</strong>
                <span>TF-IDF · Classical machine learning</span>
              </div>
              <span className="engine-state">READY</span>
            </div>

            <div className="engine-row">
              <div className="engine-icon green">BL</div>
              <div className="engine-copy">
                <strong>Bidirectional LSTM</strong>
                <span>Neural network · Sequence learning</span>
              </div>
              <span className="engine-state">READY</span>
            </div>
          </section>

          <section className="surface-card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">RECENT ACTIVITY</span>
                <h3>Latest analyses</h3>
              </div>
              <button className="text-button" onClick={() => goTo("history")}>
                View history →
              </button>
            </div>

            {history.length === 0 ? (
              <div className="empty-state">
                <div className="empty-symbol">◷</div>
                <strong>No analysis records</strong>
                <p>Your recent predictions will appear here.</p>
              </div>
            ) : (
              history.slice(0, 4).map((item) => (
                <div className="recent-row" key={item.id}>
                  <span className={`result-indicator ${item.label.toLowerCase()}`} />
                  <div className="recent-copy">
                    <strong>{item.label} classification</strong>
                    <span>{item.date}</span>
                  </div>
                  <b>{item.confidence}%</b>
                </div>
              ))
            )}
          </section>
        </div>

        <div className="research-note">
          <span className="note-mark">i</span>
          <div>
            <strong>Research limitation</strong>
            <p>
              The system classifies text based on patterns learned from its
              training dataset. It does not independently verify facts,
              sources, or claims.
            </p>
          </div>
        </div>
      </>
    );
  }

  function Detect() {
    return (
      <>
        <SectionTitle
          eyebrow="TEXT INVESTIGATION / 01"
          title="Analyse news content"
          description="Submit a headline or article to examine its predicted classification."
        />

        <section className="surface-card analysis-card">
          <div className="analysis-card-top">
            <div>
              <span className="eyebrow">INPUT DOCUMENT</span>
              <h3>News text</h3>
            </div>
            <span className="document-tag">TEXT ANALYSIS</span>
          </div>

          <textarea
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setResult(null);
              setError("");
            }}
            placeholder="Paste the news headline or full article here..."
            disabled={loading}
            aria-label="News text to analyse"
          />

          <div className="input-meta">
            <span>{wordCount} words</span>
            <span>Minimum 5 words</span>
          </div>

          <div className="analysis-controls">
            <div className="model-picker">
              <label htmlFor="model-select">SELECT CLASSIFIER</label>
              <select
                id="model-select"
                value={model}
                onChange={(event) => {
                  setModel(event.target.value);
                  setResult(null);
                  setError("");
                }}
                disabled={loading}
              >
                <option value="bilstm">BiLSTM — Deep Learning</option>
                <option value="logistic">Logistic Regression — TF-IDF</option>
              </select>
            </div>

            <div className="control-buttons">
              <button
                className="button button-quiet"
                onClick={() => {
                  setText("");
                  setResult(null);
                  setError("");
                }}
                disabled={!text || loading}
              >
                Clear text
              </button>
              <button
                className="button button-primary"
                onClick={analyseNews}
                disabled={loading}
              >
                {loading ? "Analysing..." : "Run analysis ↗"}
              </button>
            </div>
          </div>

          {error && <div className="error-message" role="alert">{error}</div>}
        </section>

        {result && (
          <section className="surface-card output-card" aria-live="polite">
            <div className="output-heading">
              <div>
                <span className="eyebrow">ANALYSIS OUTPUT</span>
                <h3>Classification result</h3>
              </div>
              <span className="output-tag">COMPLETED</span>
            </div>

            <div className="output-main">
              <div>
                <span className="output-label">PREDICTED CATEGORY</span>
                <h2 className={String(result.label).toLowerCase()}>
                  {result.label} News
                </h2>
              </div>
              <div className="confidence-block">
                <strong>{result.confidence}%</strong>
                <span>Model confidence</span>
              </div>
            </div>

            <div className="confidence-track">
              <div style={{ width: `${Math.max(0, Math.min(100, Number(result.confidence) || 0))}%` }} />
            </div>

            <div className="output-footer">
              <span>Classifier: {model === "bilstm" ? "BiLSTM" : "Logistic Regression"}</span>
              <button className="button button-quiet" onClick={() => printReport({
                text,
                label: result.label,
                confidence: result.confidence,
                model,
                date: new Date().toLocaleString(),
              })}>
                Print / Save PDF
              </button>
            </div>

            <p className="output-disclaimer">
              A model prediction is not proof that a news story is true or false.
              Verify important claims using reliable independent sources.
            </p>
          </section>
        )}
      </>
    );
  }

  function History() {
    return (
      <>
        <SectionTitle
          eyebrow="RECORDS / 02"
          title="Analysis history"
          description="Review the predictions made during this browser session."
        />

        <section className="surface-card history-card">
          {history.length === 0 ? (
            <div className="empty-state large">
              <div className="empty-symbol">◷</div>
              <strong>No records to display</strong>
              <p>Run an analysis to create your first record.</p>
              <button className="button button-primary" onClick={() => goTo("detect")}>
                Analyse news
              </button>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>SUBMITTED TEXT</th>
                    <th>RESULT</th>
                    <th>CONFIDENCE</th>
                    <th>MODEL</th>
                    <th>DATE</th>
                    <th>REPORT</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="table-text">{item.text.slice(0, 90)}{item.text.length > 90 ? "…" : ""}</td>
                      <td>
                        <span className={`result-pill ${item.label.toLowerCase()}`}>
                          {item.label}
                        </span>
                      </td>
                      <td>{item.confidence}%</td>
                      <td>{item.model === "bilstm" ? "BiLSTM" : "Logistic"}</td>
                      <td>{item.date}</td>
                      <td>
                        <button className="text-button" onClick={() => printReport(item)}>
                          Print
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <p className="page-footnote">History is currently stored in browser memory and clears when the page is refreshed.</p>
      </>
    );
  }

  function Models() {
    return (
      <>
        <SectionTitle
          eyebrow="MODEL EVALUATION / 03"
          title="Model performance"
          description="Review the classifiers used in this project and the available evaluation results."
        />

        <div className="model-grid">
          <section className="surface-card model-detail">
            <div className="model-detail-top">
              <div className="engine-icon">LR</div>
              <span className="count-tag">CLASSICAL ML</span>
            </div>
            <h3>Logistic Regression</h3>
            <p>
              A linear classification algorithm using TF-IDF features to
              represent the news text numerically.
            </p>
            <div className="model-divider" />
            <div className="model-fact"><span>Feature extraction</span><strong>TF-IDF</strong></div>
            <div className="model-fact"><span>Learning method</span><strong>Linear classifier</strong></div>
            <div className="model-fact"><span>Evaluation</span><strong>See metrics.txt</strong></div>
          </section>

          <section className="surface-card model-detail">
            <div className="model-detail-top">
              <div className="engine-icon green">BL</div>
              <span className="count-tag">DEEP LEARNING</span>
            </div>
            <h3>Bidirectional LSTM</h3>
            <p>
              A recurrent neural network that learns sequence information
              by processing text in forward and backward directions.
            </p>
            <div className="model-divider" />
            <div className="performance-number">97.39<span>%</span></div>
            <div className="performance-caption">Full article test accuracy</div>
            <div className="model-fact"><span>Headline test accuracy</span><strong>94.33%</strong></div>
          </section>
        </div>

        <div className="research-note">
          <span className="note-mark">i</span>
          <div>
            <strong>About these metrics</strong>
            <p>
              BiLSTM figures are from your recorded test evaluation. They
              describe performance on that dataset, not guaranteed accuracy
              on new or real-world news. Logistic Regression results are
              not displayed here because its measured value has not been
              supplied to this page.
            </p>
          </div>
        </div>
      </>
    );
  }

  function Explain() {
    return (
      <>
        <SectionTitle
          eyebrow="TECHNICAL OVERVIEW / 04"
          title="How the system works"
          description="An overview of the natural language processing and classification methods used in the project."
        />

        <div className="process-list">
          <article className="process-item">
            <span className="process-number">01</span>
            <div>
              <h3>Text input</h3>
              <p>The user submits a headline or news article for analysis.</p>
            </div>
            <span className="process-code">INPUT</span>
          </article>
          <article className="process-item">
            <span className="process-number">02</span>
            <div>
              <h3>Text processing</h3>
              <p>The selected model prepares the text using its configured preprocessing pipeline.</p>
            </div>
            <span className="process-code">NLP</span>
          </article>
          <article className="process-item">
            <span className="process-number">03</span>
            <div>
              <h3>Model inference</h3>
              <p>Logistic Regression or BiLSTM processes the input and generates a class prediction.</p>
            </div>
            <span className="process-code">MODEL</span>
          </article>
          <article className="process-item">
            <span className="process-number">04</span>
            <div>
              <h3>Classification output</h3>
              <p>The interface displays the predicted category and the confidence value returned by the backend.</p>
            </div>
            <span className="process-code">OUTPUT</span>
          </article>
        </div>

        <div className="model-grid explain-grid">
          <section className="surface-card">
            <span className="eyebrow">APPROACH A</span>
            <h3>TF-IDF + Logistic Regression</h3>
            <p className="body-copy">
              TF-IDF transforms words into numerical features based on their
              frequency and their importance across the dataset. Logistic
              Regression uses these features to estimate a class.
            </p>
          </section>
          <section className="surface-card">
            <span className="eyebrow">APPROACH B</span>
            <h3>Bidirectional LSTM</h3>
            <p className="body-copy">
              A BiLSTM learns from sequences in both directions. This enables
              the network to use contextual information from words before
              and after a given position in the text.
            </p>
          </section>
        </div>

        <div className="research-note">
          <span className="note-mark">i</span>
          <div>
            <strong>Explainability status</strong>
            <p>
              This page explains the model pipeline. Token-level explanations,
              such as highlighting the words that influenced an individual
              prediction, are not connected to the backend yet.
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <Topbar />
        <div className="page-content">
          {page === "dashboard" && <Dashboard />}
          {page === "detect" && <Detect />}
          {page === "history" && <History />}
          {page === "models" && <Models />}
          {page === "explain" && <Explain />}
          <footer className="footer">
            <span>FAKE NEWS DETECTION AI</span>
            <span>NEWS INTELLIGENCE / MACHINE LEARNING RESEARCH</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
