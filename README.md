# Fake News Detection System

![Python](https://img.shields.io/badge/Python-3.10--3.13-3776AB?logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-BiLSTM-EE4C2C?logo=pytorch&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-TF--IDF-F7931E?logo=scikitlearn&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-API-000000?logo=flask&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Task](https://img.shields.io/badge/Task-Fake_News_Detection-1f4e8c)
![Field](https://img.shields.io/badge/Field-NLP_%7C_Deep_Learning-f57c1f)
![Accuracy](https://img.shields.io/badge/BiLSTM_accuracy-97.39%25-2ea043)
![Built by](https://img.shields.io/badge/Built_by-Maryam_Bano-555555)

A web app that reads a news headline or article and tells you whether it looks **Real** or **Fake**, along with how confident it is. It uses a deep learning model (BiLSTM) and a simpler machine learning model (Logistic Regression), so you can compare the two.

I built this end to end on my own: data preparation, model training, the API and the web interface. It is a hands-on project to practise deep learning for text and to turn a trained model into a real, usable website.

> **Important:** this tool spots *writing patterns*. It does **not** check facts. Please read the [Limitations](#limitations) section.

---

## Screenshots

### 1. Overview dashboard
The first page, showing the system status, available models and session summary.

![Overview dashboard](fake-news-detector/screenshots/screenshot-1.png)

### 2. Analyse news: entering text
The user pastes a headline or article and chooses a model.

![Analyse news page](fake-news-detector/screenshots/screenshot-2.png)

### 3. Result: Real news
The predicted label with a confidence score.

![Real news result](fake-news-detector/screenshots/screenshot-3.png)

### 4. Result: Fake news
The same screen for a sensational, clickbait-style article.

![Fake news result](fake-news-detector/screenshots/screenshot-4.png)

### 5. Analysis history and model performance
Past analyses from the session, and how each model performed on the test data.

![History and model performance](fake-news-detector/screenshots/screenshot-5.png)

---

## What problem does it solve?

False and misleading news spreads fast online, and checking every story by hand takes time. This project shows how a computer can learn the *style* of fake news (exaggerated words, shouting, emotional headlines) and flag text that looks suspicious. It is a learning project and a demonstration, not a fact-checking service.

## What it can do

- Accepts a news headline or a full article
- Classifies it as **Real** or **Fake** and shows a **confidence score**
- Lets you choose between two models: a **BiLSTM deep learning model** and **Logistic Regression**
- Checks the input first (at least 5 words) and shows clear error messages
- Keeps a **history** of analyses during your session
- Creates a **printable report** (save as PDF) for any result
- Shows whether the backend server is online
- Works on desktop and mobile screens
- Runs entirely on free tools, with no paid APIs

## How it works (in simple words)

1. You paste text into the website (built with React).
2. The website sends it to a small server (built with Flask in Python).
3. The server cleans the text and gives it to the chosen model.
4. The model returns a label and a confidence percentage.
5. The website shows the result.

**The two models**

| Model | How it works | Why it is included |
| --- | --- | --- |
| **BiLSTM** (deep learning) | A neural network that reads the text word by word, both forwards and backwards, so it can understand context | The main model of the project |
| **Logistic Regression** | Counts how important each word is (TF-IDF) and learns which words point to Real or Fake | A simple baseline to compare against |

## Results

Tested on 20% of the dataset that the models never saw during training:

| Model | Full articles | Headlines only |
| --- | --- | --- |
| BiLSTM | **97.39%** | **94.33%** |
| Logistic Regression | *add from `backend/model/metrics.txt`* | *add from `backend/model/metrics.txt`* |

Full reports (precision, recall, confusion matrix) are saved in `backend/model/metrics_dl.txt` and `backend/model/metrics.txt` after training.

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React.js, Vite, HTML, CSS, JavaScript |
| Backend | Python, Flask, Gunicorn |
| Deep learning | PyTorch (BiLSTM) |
| Machine learning and NLP | scikit-learn (TF-IDF, Logistic Regression), NLTK |
| Data | Pandas, Kaggle "Fake and Real News Dataset" |
| Tools | Google Colab, VS Code, Git and GitHub |

## Project structure

```
fake-news-detector/
├── backend/
│   ├── app.py            # Flask server and API
│   ├── data.py           # Loads and splits the dataset
│   ├── preprocess.py     # Text cleaning for Logistic Regression
│   ├── dl_model.py       # BiLSTM model and text encoding
│   ├── train.py          # Trains Logistic Regression
│   ├── train_dl.py       # Trains the BiLSTM
│   ├── requirements.txt
│   ├── data/             # Put Fake.csv and True.csv here
│   └── model/            # Trained models and metrics are saved here
├── frontend/
│   ├── index.html
│   ├── package.json
│   └── src/              # App.jsx, main.jsx, styles.css
└── fake-news-detector/screenshots/
```

## How to run it on your computer

**You need:** Python 3.10 to 3.13, Node.js (LTS version) and Git.

### Step 1: Get the dataset
Download the [Fake and Real News Dataset](https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset) from Kaggle, unzip it, and copy `Fake.csv` and `True.csv` into `backend/data/`.

### Step 2: Set up and train the models (one time only)
```bash
cd backend
python -m venv venv
venv\Scripts\activate            # Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
python train.py                  # Logistic Regression (a few minutes)
python train_dl.py               # BiLSTM (faster on a GPU)
```

**Tip:** training the BiLSTM is much faster on Google Colab's free GPU. Upload the project, set Runtime to T4 GPU, run both training scripts, then download the `model` folder into `backend/`.

### Step 3: Start the backend (keep this terminal open)
```bash
python app.py
```
The server runs at http://localhost:5000.

### Step 4: Start the frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. The sidebar should say **Backend Online**.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/status` | Check that the server is running |
| POST | `/api/predict` | Classify a text |

Example request:
```json
{ "text": "Your news text here", "model": "bilstm" }
```
`model` can be `"bilstm"` or `"logistic"`. Example response:
```json
{ "label": "Fake", "confidence": 93.2 }
```

## Try it yourself: sample statements

Paste these into the **Analyse news** page. They are examples I wrote in the style of the training data, so the models usually get them right, but results can vary by model.

**Fake-style examples**

1. BREAKING: Senator Caught Hiding Secret Documents That Media Doesn't Want You To See
2. SHOCKING VIDEO: Protesters Paid Millions By Billionaire To Riot In Major Cities, Insider Reveals
3. Leaked Emails PROVE Government Is Hiding The Real Reason Behind Gas Prices
4. URGENT CLICK: Share Before They Delete This! Federal Agents Raid Home Of Outspoken Activist have paid 200 dollars. CLICK TO KNOW MORE

**Real-style examples**

1. WASHINGTON — The U.S. Senate voted on Tuesday to approve a bill that would fund federal agencies through the end of the fiscal year, officials said.
2. The Federal Reserve held interest rates steady on Wednesday and said it expects to raise borrowing costs gradually if the economy continues to improve.
3. NEW YORK — Stocks on Wall Street closed higher on Friday as investors weighed company earnings and economic data.
4. U.S. unemployment fell to its lowest level in several years in the latest month, the Labor Department said on Friday.

**An example where it gets confused:** *"Scientists have discovered a new planet made entirely of chocolate."* This is untrue, but the text sounds calm and formal, so a model can label it Real. See [Limitations](#limitations).

## Limitations

Being honest about what this project cannot do:

- **It does not check facts.** It only learns writing style. A calm, professional-sounding false story can be labelled Real, and an unusual true story can be labelled Fake.
- **Example:** the sentence *"Scientists have discovered a new planet made entirely of chocolate"* was labelled Real by the BiLSTM (83%) and Fake by Logistic Regression (94.6%). Neither model knows a chocolate planet is impossible.
- **The training data is narrow.** It is mostly US political news from 2016 to 2017, so accuracy on other topics, newer events, or news from other countries can be much lower.
- **High scores do not mean real-world accuracy.** The 97% figure is for this dataset's test data, not for all news.
- **Short headlines are less reliable** than full articles.
- **English only.**
- **Confidence is not truth.** A 95% confidence means the text strongly resembles one class in the training data, not that the claim is 95% likely to be true.

To reduce one obvious shortcut, the "(Reuters)" tag is removed from articles before training, so the models cannot just learn "Reuters means real".

## Future improvements

- Support for Urdu and local news datasets
- Newer and more varied training data
- Compare with transformer models such as DistilBERT
- Highlight the words that influenced each prediction
- Link results to trusted fact-checking websites
- Warn the user when the two models disagree

## About me

I'm **Maryam Bano**, and I designed and built every part of this project: collecting and cleaning the data, training and testing both models, writing the Flask API and designing the React interface.

## Contact

- Email: [maryambano.official@gmail.com](mailto:maryambano.official@gmail.com)
- LinkedIn: [linkedin.com/in/realmaryambano](https://linkedin.com/in/realmaryambano)
- GitHub: [github.com/Realmaryambano](https://github.com/Realmaryambano)

## Acknowledgements

Dataset: "Fake and Real News Dataset" on Kaggle (by Clément Bisaillon). Built with free and open-source tools.