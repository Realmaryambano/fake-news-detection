import re
import torch
from torch import nn

MAX_LEN = 200

def tokenize(text):
    text = re.sub(r"^.{0,100}?\(Reuters\)\s*-?", " ", str(text))  # avoid source leakage
    text = re.sub(r"reuters|https?://\S+|www\.\S+", " ", text, flags=re.I)
    return re.findall(r"[a-z]+", text.lower())[:MAX_LEN]

def encode(text, vocab):
    ids = [vocab.get(w, 1) for w in tokenize(text)]  # 1 = unknown word
    return ids + [0] * (MAX_LEN - len(ids))          # 0 = padding

class BiLSTM(nn.Module):
    def __init__(self, vocab_size):
        super().__init__()
        self.embedding = nn.Embedding(vocab_size, 64, padding_idx=0)
        self.lstm = nn.LSTM(64, 64, batch_first=True, bidirectional=True)
        self.dropout = nn.Dropout(0.4)
        self.out = nn.Linear(128, 1)

    def forward(self, x):
        lengths = (x != 0).sum(1).clamp(min=1).cpu()
        packed = nn.utils.rnn.pack_padded_sequence(
            self.embedding(x), lengths, batch_first=True, enforce_sorted=False)
        hidden, _ = self.lstm(packed)
        hidden, _ = nn.utils.rnn.pad_packed_sequence(hidden, batch_first=True, padding_value=-1e9)
        return self.out(self.dropout(hidden.max(1).values)).squeeze(1)
