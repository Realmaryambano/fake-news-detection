from collections import Counter
import torch
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from torch.utils.data import DataLoader, TensorDataset
from data import BASE, load_split
from dl_model import BiLSTM, encode, tokenize

torch.manual_seed(42)
device = "cuda" if torch.cuda.is_available() else "cpu"
train, test = load_split()
train, val = train_test_split(train, test_size=0.1, stratify=train.label, random_state=42)

def samples(d):  # full articles + headlines alone
    full = (d.title + " " + d.text).tolist()
    return full + d.title.tolist(), d.label.tolist() * 2

train_x, train_y = samples(train)
counts = Counter(w for t in train_x for w in tokenize(t))
vocab = {w: i + 2 for i, (w, _) in enumerate(counts.most_common(20000))}

def loader(texts, labels, shuffle=False):
    x = torch.tensor([encode(t, vocab) for t in texts])
    y = torch.tensor(labels, dtype=torch.float)
    return DataLoader(TensorDataset(x, y), batch_size=128, shuffle=shuffle)

def predict(model, data):
    model.eval()
    with torch.no_grad():
        return torch.cat([(model(x.to(device)) > 0).cpu() for x, _ in data]).int().numpy()

model = BiLSTM(len(vocab) + 2).to(device)
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
loss_fn = torch.nn.BCEWithLogitsLoss()
train_data = loader(train_x, train_y, shuffle=True)
val_x, val_y = samples(val)
val_data = loader(val_x, val_y)
(BASE / "model").mkdir(exist_ok=True)
best, path, log = 0, BASE / "model" / "bilstm.pt", ""

for epoch in range(1, 5):
    model.train()
    total = 0
    for x, y in train_data:
        optimizer.zero_grad()
        loss = loss_fn(model(x.to(device)), y.to(device))
        loss.backward()
        optimizer.step()
        total += loss.item()
    acc = accuracy_score(val_y, predict(model, val_data))
    line = f"Epoch {epoch}: loss {total / len(train_data):.4f}, validation accuracy {acc:.4f}"
    print(line)
    log += line + "\n"
    if acc > best:
        best = acc
        torch.save({"vocab": vocab, "state": model.state_dict()}, path)

model.load_state_dict(torch.load(path, map_location=device)["state"])
for name, texts in [("Full articles", (test.title + " " + test.text).tolist()),
                    ("Headlines only", test.title.tolist())]:
    pred = predict(model, loader(texts, test.label.tolist()))
    log += (f"\n== {name} ==\nAccuracy: {accuracy_score(test.label, pred):.4f}\n"
            f"{classification_report(test.label, pred, target_names=['Fake', 'Real'])}"
            f"Confusion matrix:\n{confusion_matrix(test.label, pred)}\n")
print(log)
(BASE / "model" / "metrics_dl.txt").write_text(log)
