from flask import Flask, request, jsonify, send_from_directory, session, redirect, url_for
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User, Doctor, Medicine, Appointment, Order, OrderItem
import os

app = Flask(__name__, static_folder="../frontend", static_url_path="")
app.secret_key = 'your_secret_key_here' # In production, use a secure secret key
CORS(app)

# SQLite Configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'clinic.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

# Create database and add dummy data
with app.app_context():
    db.create_all()
    if not Doctor.query.first():
        doctors = [
            Doctor(name='Dr. Vigensh', specialization='General Physician'),
            Doctor(name='Dr. Aravind', specialization='Cardiologist'),
            Doctor(name='Dr. Vishali', specialization='Dermatologist'),
            Doctor(name='Dr. Nive', specialization='Pediatrician'),
            Doctor(name='Dr. Rithick', specialization='Orthopedic'),
            Doctor(name='Dr. Shere', specialization='Neurologist'),
            Doctor(name='Dr. Sneha', specialization='Gastroenterologist')
        ]
        db.session.bulk_save_objects(doctors)
        
        medicines = [
            Medicine(name='Paracetamol', price=1.5, description='Pain relief and fever reducer'),
            Medicine(name='Amoxicillin', price=5.0, description='Antibiotic for bacterial infections'),
            Medicine(name='Cetirizine', price=2.0, description='Antihistamine for allergies'),
            Medicine(name='Ibuprofen', price=3.0, description='Anti-inflammatory pain reliever'),
            Medicine(name='Omeprazole', price=4.5, description='Treats acid reflux and ulcers'),
            Medicine(name='Azithromycin', price=12.0, description='Antibiotic for respiratory infections'),
            Medicine(name='Metformin', price=8.0, description='Medication for type 2 diabetes'),
            Medicine(name='Atorvastatin', price=15.0, description='Statin for lowering cholesterol'),
            Medicine(name='Amlodipine', price=6.5, description='Treats high blood pressure'),
            Medicine(name='Salbutamol', price=9.0, description='Inhaler for asthma and COPD')
        ]
        db.session.bulk_save_objects(medicines)
        db.session.bulk_save_objects(medicines)
        db.session.commit()

# Authentication API
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 400
    
    hashed_password = generate_password_hash(data['password'])
    new_user = User(name=data['name'], email=data['email'], password=hashed_password)
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'User registered successfully'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    if user and check_password_hash(user.password, data['password']):
        session['user_id'] = user.id
        session['user_name'] = user.name
        return jsonify({'message': 'Login successful', 'user': {'name': user.name}}), 200
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Logged out successfully'}), 200

@app.route('/api/user_status', methods=['GET'])
def user_status():
    if 'user_id' in session:
        return jsonify({'logged_in': True, 'user': {'name': session['user_name']}}), 200
    return jsonify({'logged_in': False}), 200

# API Endpoints
@app.route('/api/doctors', methods=['GET'])
def get_doctors():
    doctors = Doctor.query.all()
    return jsonify([{'id': d.id, 'name': d.name, 'specialization': d.specialization} for d in doctors])

@app.route('/api/medicines', methods=['GET'])
def get_medicines():
    medicines = Medicine.query.all()
    return jsonify([{'id': m.id, 'name': m.name, 'price': m.price, 'description': m.description} for m in medicines])

@app.route('/api/appointments', methods=['POST'])
def book_appointment():
    data = request.json
    try:
        new_appointment = Appointment(
            patient_name=data['patient_name'],
            patient_age=data['patient_age'],
            patient_gender=data['patient_gender'],
            problem=data['problem'],
            doctor_id=data['doctor_id'],
            date=data['date'],
            time_slot=data['time_slot'],
            type=data['type']
        )
        db.session.add(new_appointment)
        db.session.commit()
        return jsonify({'message': 'Appointment booked successfully', 'id': new_appointment.id}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/orders', methods=['POST'])
def place_order():
    data = request.json
    try:
        new_order = Order(
            patient_name=data['patient_name'],
            address=data['address'],
            contact=data['contact'],
            total_price=data['total_price']
        )
        db.session.add(new_order)
        db.session.flush() # Get order id
        
        for item in data['items']:
            new_item = OrderItem(
                order_id=new_order.id,
                medicine_id=item['medicine_id'],
                quantity=item['quantity']
            )
            db.session.add(new_item)
            
        db.session.commit()
        return jsonify({'message': 'Order placed successfully', 'id': new_order.id}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# Frontend Routes
@app.route('/')
def index():
    if 'user_id' not in session:
        return redirect(url_for('login_page'))
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/consultation')
def consultation():
    if 'user_id' not in session:
        return redirect(url_for('login_page'))
    return send_from_directory(app.static_folder, 'consultation.html')

@app.route('/pharmacy')
def pharmacy():
    if 'user_id' not in session:
        return redirect(url_for('login_page'))
    return send_from_directory(app.static_folder, 'pharmacy.html')

@app.route('/login')
def login_page():
    return send_from_directory(app.static_folder, 'login.html')

@app.route('/register')
def register_page():
    return send_from_directory(app.static_folder, 'register.html')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
