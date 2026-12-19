import re
from functools import lru_cache
from nltk.stem import PorterStemmer
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

stemmer = PorterStemmer()
stem = lru_cache(maxsize=100_000)(stemmer.stem)

def clean_text(text):
    text = str(text)
    # Real articles in this dataset start with "CITY (Reuters) -". Remove it,
    # or the model just learns "Reuters = real".
    text = re.sub(r"^.{0,100}?\(Reuters\)\s*-?", " ", text)
    text = re.sub(r"reuters|https?://\S+|www\.\S+", " ", text, flags=re.I)
    words = re.findall(r"[a-z]+", text.lower())
    return " ".join(stem(w) for w in words if len(w) > 1 and w not in ENGLISH_STOP_WORDS)
