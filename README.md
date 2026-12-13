# #068 — NLP Lab (Intermediate)

A rule-based natural-language-processing lab that runs entirely offline in one HTML file.

## Features
- Add up to 20 documents (or load 3 built-in sample documents); documents persist in `localStorage`.
- **Tokenization** with a regex tokenizer (lowercase, alphanumeric + apostrophes).
- **Stopword removal** using a fixed English stopword list (toggleable).
- **Word frequency** table with bars (top 12 terms).
- **TF-IDF** per document: TF = count ÷ document length, IDF = ln((1+N)/(1+df)) + 1; top 5 distinctive terms per document.
- **Sentiment** from a small positive/negative lexicon, with simple negation handling ("not good" flips polarity).
- Corpus stats: token count, unique words, sentence count, average word length.
- Validation and empty states (empty document, analyzing with no documents, all-stopword text).

## How to run
Open `index.html` in any modern browser (double-click works — `file://` is fine). No server, no build step, no internet needed.

## Tech
Single self-contained HTML file: inline CSS and vanilla JavaScript. No CDN, no external assets, no APIs. Data stays in your browser's `localStorage` only.

## Honest limits
- This is **rule-based NLP, not a trained model**: no embeddings, no machine learning, no language understanding.
- The sentiment lexicon is small (~50 words) and English-only; sarcasm, context and other languages will fool it.
- Tokenization is a simple regex — it does not handle hyphenation, stemming or lemmatization ("running" ≠ "run").
- TF-IDF is computed exactly as documented, but on tiny corpora the scores are illustrative, not statistically meaningful.

Built by MITHAIGHAR TOUFIQ
