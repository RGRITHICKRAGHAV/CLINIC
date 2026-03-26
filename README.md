# Clinic Management System

A professional, full-stack Clinic Management System designed for efficient patient consultation and pharmacy management. This application features secure user authentication, doctor appointment booking, and a dedicated pharmacy module for ordering medicines.

## 🚀 Features

- **User Authentication**: Secure registration and login system with session management.
- **Doctor Consultation**: 
  - Browse available doctors by specialization.
  - Book appointments with specific time slots.
  - Manage patient details and appointment types.
- **Pharmacy Module**:
  - Explore a catalog of medicines with descriptions and pricing.
  - Add items to cart and place orders.
  - Track order details and total pricing.
- **Responsive Design**: Modern and clean UI built with Vanilla CSS and HTML.

## 🛠️ Tech Stack

- **Backend**: Python (Flask), Flask-SQLAlchemy (SQLite), Flask-CORS.
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+).
- **Database**: SQLite (Local file-based database).

## 📁 Project Structure

```text
CLINIC/
├── backend/
│   ├── app.py              # Main Flask application & API endpoints
│   ├── models.py           # Database models (SQLAlchemy)
│   ├── requirements.txt    # Python dependencies
│   └── clinic.db           # SQLite database (auto-generated)
├── frontend/
│   ├── index.html          # Main dashboard
│   ├── login.html          # User login page
│   ├── register.html       # User registration page
│   ├── consultation.html    # Appointment booking page
│   ├── pharmacy.html        # Medicine ordering page
│   ├── script.js           # Frontend logic & API integration
│   └── style.css           # Custom styling
└── README.md               # Project documentation
```

## ⚙️ Setup & Installation

### Prerequisites

- Python 3.8 or higher installed on your system.

### Steps

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd CLINIC
   ```

2. **Set up a Virtual Environment** (Optional but recommended):
   ```bash
   python -m venv .venv
   .venv\Scripts\activate  # On Windows
   source .venv/bin/activate  # On macOS/Linux
   ```

3. **Install Dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

## 🏃 Running the Application

1. **Start the Backend Server**:
   From the `backend` directory, run:
   ```bash
   python app.py
   ```
   The server will start on `http://127.0.0.1:5000`.

2. **Access the Frontend**:
   The application is served by Flask. Open your browser and navigate to:
   `http://127.0.0.1:5000/`

   *Note: On the first run, the system will automatically initialize the database with dummy doctor and medicine data.*

## 🔒 Authentication

- **Register**: Create a new account at `http://127.0.0.1:5000/register`.
- **Login**: Access your account at `http://127.0.0.1:5000/login`.
- **Session Management**: Secure routes redirect unauthenticated users back to the login page.

---
*Created with ❤️ for professional clinic management.*
