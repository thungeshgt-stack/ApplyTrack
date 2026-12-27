
# ApplyTrack – Job Application Tracker

ApplyTrack is a web-based application that helps users manage and track their job and internship applications in one place.

## Features

- Add new job applications.
- View all saved applications.
- Edit application details.
- Delete applications.
- Track application statuses.
- Search applications.
- Filter applications by status.
- Sort applications.
- Paginate application records.
- View application notes.
- Dashboard statistics.

## Application Screenshots

### Dashboard
![ApplyTrack Dashboard](screenshots/dashboard.png)

### Add Application
![Add Application](screenshots/add-application.png)



### Application Notes
![Application Notes](screenshots/application-notes.png)


## Technology Stack

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Python
- Flask
- SQLite

**Testing**
- Pytest

## Project Structure

```text
ApplyTrack/
├── database/
│   ├── db.py
│   └── applytrack.db
├── static/
│   ├── style.css
│   └── script.js
├── templates/
│   └── index.html
├── app.py
├── test_app.py
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/thungeshgt-stack/ApplyTrack.git
```

### 2. Navigate into the project

```bash
cd "New folder (4)"
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

### 4. Activate the virtual environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the application

```bash
python app.py
```

Open this address in your browser:

http://127.0.0.1:5000

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/applications | Retrieve all applications |
| POST | /api/applications | Create an application |
| PUT | /api/applications/ID | Update an application |
| DELETE | /api/applications/ID | Delete an application |

## Running Tests

Run the automated test suite:

```bash
pytest -v
```

## Database

ApplyTrack uses SQLite to store application records.

The database stores:
- Company name
- Job role
- Location
- Application status
- Applied date
- Interview date
- Notes
- Creation timestamp

## Project Status

Core CRUD functionality, frontend operations, and automated backend tests have been implemented.

Further improvements and deployment preparation are ongoing.
