# AutoReview — Car Dealership Review Platform

A full-stack dealership directory and customer review application built with Django, React, and SQLite.

## Features
- Register, log in, and log out
- Browse dealerships and filter by state
- View dealership details and customer reviews
- Submit reviews with vehicle details
- Basic review sentiment classification
- Django admin for submitted reviews

## Run locally (Windows PowerShell)

Backend:
```powershell
cd server
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
py manage.py migrate
py manage.py createsuperuser
py manage.py runserver
```

Frontend (new terminal):
```powershell
cd server\frontend
npm install
npm start
```

Open http://localhost:3000. Django admin: http://127.0.0.1:8000/admin/.

Seed data is stored in `server/database/data/`.
Repository: https://github.com/ndthanh2006-del/xrwvm-fullstack_developer_capstone
