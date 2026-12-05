# SycoCheck

SycoCheck is a local mirror for AI flattery. It scores how sycophantic an AI assistant's answer is, highlights praise and pushback evidence, identifies missing critical elements (risks, alternatives, questions), and provides a "Flattery Gap" test to see if the AI was nicer because it knew the idea was yours.

## Setup & Running

### Backend
```bash
cd backend
python -m venv venv
# On Windows: venv\Scripts\activate | On macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python manage.py makemigrations mirror
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Limitations
- SycoCheck is purely a **pattern checker**. It cannot judge whether an AI answer is true or factually correct.
- A candid answer can still be wrong, and a warm/flattering answer can accidentally be right.

## Privacy Note
Everything stays entirely local in your SQLite database (`backend/db.sqlite3`). No external API calls are made.
