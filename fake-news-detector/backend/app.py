from pathlib import Path
import joblib
import torch
from flask import Flask, jsonify, request
from flask_cors import CORS
from dl_model import BiLSTM, encode, tokenize
from preprocess import clean_text

app = Flask(__name__)
CORS(app)
app.config["MAX_CONTENT_LENGTH"] = 200_000
MODELS = Path(__file__).parent / "model"
torch.set_num_threads(1)

baseline = joblib.load(MODELS / "model.joblib") if (MODELS / "model.joblib").exists() else None
deep = vocab = None
if (MODELS / "bilstm.pt").exists():
    saved = torch.load(MODELS / "bilstm.pt", map_location="cpu")
    vocab = saved["vocab"]
    deep = BiLSTM(len(vocab) + 2)
    deep.load_state_dict(saved["state"])
    deep.eval()

@app.get("/")
@app.get("/api/status")
def health():
    return jsonify(status="ok", bilstm=deep is not None, logistic=baseline is not None)

@app.post("/api/predict")
def predict():
    data = request.get_json(silent=True) or {}
    text = str(data.get("text", "")).strip()
    choice = data.get("model", "bilstm")
    if len(text.split()) < 5:
        return jsonify(error="Enter at least 5 words."), 400
    if (deep if choice == "bilstm" else baseline) is None:
        return jsonify(error="Model not found. Train it, then restart the server."), 503
    if choice == "bilstm":
        if sum(w in vocab for w in tokenize(text)) < 3:
            return jsonify(error="Not enough recognisable English words."), 400
        with torch.no_grad():
            real_p = torch.sigmoid(deep(torch.tensor([encode(text, vocab)]))).item()
    else:
        cleaned = clean_text(text)
        if baseline.named_steps["tfidf"].transform([cleaned]).nnz < 3:
            return jsonify(error="Not enough recognisable English words."), 400
        real_p = float(baseline.predict_proba([cleaned])[0][1])
    return jsonify(label="Real" if real_p >= 0.5 else "Fake",
                   confidence=round(max(real_p, 1 - real_p) * 100, 1))

if __name__ == "__main__":
    app.run(port=5000)
