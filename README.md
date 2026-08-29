# Booking-to-SPA Conversion Intelligence (BCI)

A lightweight decision-support prototype for identifying at-risk property bookings, estimating booking-to-SPA conversion probability, and supporting cross-functional intervention across Sales, Credit / Loan Administration, and Legal.

## Tech Stack

### Backend
- Python 3.11
- FastAPI
- Uvicorn
- SQLAlchemy
- SQLite
- Pydantic

### Frontend
- React
- TypeScript
- Vite
- Material UI (MUI)
- Recharts

---

# Local Development Setup

## Prerequisites

Install the following before running the prototype:

- Python 3.11.x
- Node.js LTS
- npm

> **Important:** Use Python 3.11 for this prototype. The current dependency versions are not compatible with Python 3.13.

## 1. Install Python 3.11

Download Python 3.11.9 from the official Python website:

https://www.python.org/downloads/release/python-3119/

During installation, make sure the following option is enabled:

```text
Add python.exe to PATH
```
---
## 2. After installation

Close your current Git Bash window and open a **new Git Bash**.

Run:
```text
py -3.11 --version
```
You should get:
```text
Python 3.11.x
```

Then go back to your project:
```text
cd /c/Users/user/Downloads/bci-prototype/backend
```

Create the virtual environment:
```text
py -3.11 -m venv .venv
```

Activate it:
```text
source .venv/Scripts/activate
```

Verify:
```text
python --version
```

It should say:
```text
Python 3.11.x
```

Then run:
```text
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Finally:
```text
python run.py
```

Open:
```text
http://localhost:8000/docs
```


---
### (Backend)
## 3. Start the backend on port 8001
If:
```text
$ python run.py
INFO:     Will watch for changes in these directories: ['C:\\Users\\user\\Downloads\\bci-prototype\\backend']
ERROR:    [WinError 10013] An attempt was made to access a socket in a way forbidden by its access permissions
(.venv)
```

then runs:
```text
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

If that gives:
```text
INFO:     Uvicorn running on http://127.0.0.1:8001
```
then the backend is working.

Open:
```text
http://127.0.0.1:8001/docs
```

Then also try:
```text
http://127.0.0.1:8001/api/bookings
```

---
### (Frontend)
## 4. Start the frontend

Open a second **Git Bash window**.

Run:
```text
cd /c/Users/user/Downloads/bci-prototype/frontend
```

Then:
```text
npm install
```

After it finishes:
```text
npm run dev
```

You should see something like:
```text
Local: http://localhost:5173/
```

Open:
```text
http://localhost:5173
```

