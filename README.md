# 鍵 KAGI — Personal Japanese Lock

A private, personalized Japanese learning website built just for you.

## Features

- **Personal PIN Lock**: Set your name, starting level, and 4-digit PIN on first visit. Your PIN is hashed locally (`SHA-256`) and all progress stays privately in your browser, with one-click JSON export/import backup.
- **Daily Japanese Lock Gate**: Unlock today's 5-question seal to maintain your daily streak. Missed items are re-queued until you pass them.
- **Adaptive "Keep Testing Me" Engine**: Automatically adjusts difficulty from **Tier 1 (Kana & First Words)** through **Tier 5 (JLPT N3 Natural Expressions)** based on your accuracy, using SM-2 spaced repetition to re-test weak spots more often.
- **All 4 Study Modes**:
  - **Spaced Repetition** (auto-schedules reviews from 2 minutes up to weeks)
  - **Multiple Choice** (`1`–`4` keyboard shortcuts)
  - **Typing Recall** (type romaji, kana, or English meaning)
  - **Japanese Audio Listening** (built-in `ja-JP` speech synthesis with normal & slow speed)
- **My Personal Vault**: Add your own Japanese words, kanji, or phrases at any time — they immediately enter your adaptive review queue.

## Visit Anywhere (GitHub Pages)

Because this site is pure HTML, CSS, and ES Modules with zero build step, you can host it for free on GitHub Pages:

1. Push this repository to GitHub (`lockting/Japanese-Lock`).
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
4. Bookmark your personal URL (`https://lockting.github.io/Japanese-Lock/`) on your phone or laptop!