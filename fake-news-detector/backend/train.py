from pathlib import Path
import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.pipeline import Pipeline
from data import load_split
from preprocess import clean_text

base = Path(__file__).parent
train, test = load_split()

print("Cleaning text (takes a few minutes)...")
def prepare(d):
    full = (d.title + " " + d.text).map(clean_text)
    heads = d.title.map(clean_text)  # so headline-only input also works
    return full, heads

train_full, train_heads = prepare(train)
test_full, test_heads = prepare(test)

model = Pipeline([
    ("tfidf", TfidfVectorizer(max_features=50000, ngram_range=(1, 2), min_df=3, sublinear_tf=True)),
    ("clf", LogisticRegression(max_iter=1000, C=5)),
])
model.fit(pd.concat([train_full, train_heads]), pd.concat([train.label, train.label]))

report = ""
for name, X in [("Full articles", test_full), ("Headlines only", test_heads)]:
    pred = model.predict(X)
    report += (f"\n== {name} ==\nAccuracy: {accuracy_score(test.label, pred):.4f}\n"
               f"{classification_report(test.label, pred, target_names=['Fake', 'Real'])}"
               f"Confusion matrix (rows=actual):\n{confusion_matrix(test.label, pred)}\n")
print(report)
(base / "model").mkdir(exist_ok=True)
(base / "model" / "metrics.txt").write_text(report)
joblib.dump(model, base / "model" / "model.joblib", compress=3)
print("Saved model/model.joblib")
