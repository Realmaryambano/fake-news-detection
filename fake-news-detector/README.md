# Fake News Detection System
React frontend + Flask backend + a BiLSTM deep learning model (PyTorch), compared with TF-IDF and Logistic Regression.

## 1. Install
- Python 3.10 to 3.13 (tick "Add to PATH" on Windows)
- Node.js LTS
- VS Code

## 2. Download the dataset
Get "Fake and Real News Dataset" from
https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset
Unzip it and copy `Fake.csv` and `True.csv` into `backend/data/`.

## 3. Train and start the backend (terminal 1)
    cd backend
    python -m venv venv
    venv\Scripts\activate          # Mac/Linux: source venv/bin/activate
    pip install -r requirements.txt
    python train.py                # Logistic Regression
    python train_dl.py             # BiLSTM (much faster on a GPU)
    python app.py
Train only once. Results are saved in `model/metrics.txt` and `model/metrics_dl.txt` (use them in your report).

### Faster: train in Google Colab (free GPU)
Upload the zip to Colab, set Runtime > Change runtime type > T4 GPU, then run:

    !unzip fake-news-detector.zip
    # upload Fake.csv and True.csv into fake-news-detector/backend/data/
    %cd fake-news-detector/backend
    !pip install scikit-learn==1.7.2 nltk
    !python train.py && python train_dl.py
    !zip -r models.zip model

Download `models.zip` and extract its `model` folder into your `backend` folder.

## 4. Start the frontend (terminal 2)
    cd frontend
    npm install
    npm run dev
Open http://localhost:5173

## 5. Deploy free
1. Push the project to GitHub, including `model.joblib` and `bilstm.pt` in `backend/model/`.
2. **Backend on Render:** New > Web Service > your repo.
   - Root directory: `backend`
   - Build: `pip install -r requirements.txt`
   - Start: `gunicorn app:app`
   - Environment variable: `PYTHON_VERSION` = `3.12.8`
   - Instance type: Free
3. **Frontend on Vercel:** import the repo, root directory `frontend`, add
   `VITE_API_URL` = your Render URL (no `/` at the end), then deploy.

Note: a free Render server sleeps when idle, so open the site a minute before a demo.
Hugging Face Spaces (in the original plan) now needs a paid plan for Docker apps.

## API
`POST /api/predict` with `{"text": "..."}` returns `{"label": "Fake", "confidence": 93.2}`

## Limitations (mention in your viva)
- It learns writing style from one dataset; it does not fact-check.
- High test accuracy does not mean the same accuracy on today's news or Pakistani news.
- Short headlines are less reliable than full articles.

## Common problems
- "Cannot reach the server": keep terminal 1 running.
- PowerShell blocks activate: use Command Prompt.
- "Model not found": run `python train.py`, then restart `app.py`.
