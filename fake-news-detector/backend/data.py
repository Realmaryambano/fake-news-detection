from pathlib import Path
import pandas as pd
from sklearn.model_selection import train_test_split

BASE = Path(__file__).parent

def load_split():
    """Same cleaned split for both models, so their scores can be compared."""
    fake = pd.read_csv(BASE / "data" / "Fake.csv").assign(label=0)
    real = pd.read_csv(BASE / "data" / "True.csv").assign(label=1)
    df = pd.concat([fake, real]).drop_duplicates(subset="text")
    return train_test_split(df, test_size=0.2, stratify=df.label, random_state=42)
