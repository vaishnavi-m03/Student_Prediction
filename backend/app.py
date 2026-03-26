from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
import pickle # For loading the trained ML model and scaler
import numpy as np
from datetime import datetime

app = Flask(__name__) # Initialize Flask app

# ===================== CONFIG =====================

app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:@localhost/students_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key'

CORS(app) # Enable CORS for all routes
db = SQLAlchemy(app) # Initialize SQLAlchemy with the Flask app

# ===================== MODELS =====================

class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    first_name = db.Column(db.String(80), nullable=False)
    last_name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)  # Normal password
    roll_number = db.Column(db.String(50), unique=True, nullable=False)
    course = db.Column(db.String(100), nullable=False)
    year = db.Column(db.Integer, nullable=False)
    contact = db.Column(db.String(20), nullable=False)
    address = db.Column(db.Text, nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Prediction(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('student.id'), nullable=False)
    attendance = db.Column(db.Float, nullable=False)
    study_hours = db.Column(db.Float, nullable=False)
    past_score = db.Column(db.Float, nullable=False)
    assignments_submitted = db.Column(db.Integer, nullable=False)
    extracurricular = db.Column(db.Integer, nullable=False)
    predicted_grade = db.Column(db.String(10), nullable=False)
    probability = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship('Student', backref='predictions')


with app.app_context(): # Create tables if they don't exist
    db.create_all()

# ===================== LOAD ML =====================

try:
    model = pickle.load(open('model.pkl', 'rb')) # Load the trained model
    scaler = pickle.load(open('scaler.pkl', 'rb')) # Load the scaler for feature scaling
    print("✅ Model Loaded Successfully")
except Exception as e:
    print("❌ Model Loading Failed:", str(e))
    model = None
    scaler = None


# ===================== AUTH =====================

@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.json

        if Student.query.filter_by(username=data['username']).first():
            return jsonify({'error': 'Username already exists'}), 400

        new_student = Student(
            username=data['username'],
            first_name=data['first_name'],
            last_name=data['last_name'],
            email=data['email'],
            password=data['password'],  # Normal password
            roll_number=data['roll_number'],
            course=data['course'],
            year=data['year'],
            contact=data['contact'],
            address=data['address'],
            is_admin=(data['username'] == 'admin')
        )

        db.session.add(new_student)
        db.session.commit()

        return jsonify({'message': 'Registration successful'}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.json
        student = Student.query.filter_by(username=data['username']).first()

        # Direct password comparison
        if student and student.password == data['password']:
            return jsonify({
                'message': 'Login successful',
                'student': {
                    'id': student.id,
                    'username': student.username,
                    'first_name': student.first_name,
                    'last_name': student.last_name,
                    'email': student.email,
                    'roll_number': student.roll_number,
                    'course': student.course,
                    'year': student.year,
                    'contact': student.contact,
                    'address': student.address,
                    'is_admin': student.is_admin
                }
            }), 200

        return jsonify({'error': 'Invalid credentials'}), 401

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ===================== PROFILE =====================

@app.route('/api/profile/<int:id>', methods=['GET'])
def get_profile(id):
    try:
        student = Student.query.get(id)
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        return jsonify({
            'id': student.id,
            'username': student.username,
            'first_name': student.first_name,
            'last_name': student.last_name,
            'email': student.email,
            'roll_number': student.roll_number,
            'course': student.course,
            'year': student.year,
            'contact': student.contact,
            'address': student.address,
            'is_admin': student.is_admin
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/profile/<int:id>', methods=['PUT'])
def update_profile(id):
    try:
        student = Student.query.get(id)
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        data = request.json
        print(f"Updating profile for student ID: {id}")
        print(f"Data received: {data}")
        
        # Update fields
        student.first_name = data.get('first_name', student.first_name)
        student.last_name = data.get('last_name', student.last_name)
        student.email = data.get('email', student.email)
        student.contact = data.get('contact', student.contact)
        student.address = data.get('address', student.address)
        student.course = data.get('course', student.course)
        
        if 'year' in data and data['year']:
            student.year = int(data['year'])
        
        db.session.commit()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'student': {
                'id': student.id,
                'first_name': student.first_name,
                'last_name': student.last_name,
                'email': student.email,
                'contact': student.contact,
                'address': student.address,
                'course': student.course,
                'year': student.year
            }
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Profile update error: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ===================== PREDICTION =====================

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        if model is None or scaler is None:
            return jsonify({'error': 'Model not loaded'}), 500

        data = request.json

        student = Student.query.get(data['student_id'])
        if not student:
            return jsonify({'error': 'Student not found'}), 404

        features = np.array([[ 
            float(data['attendance']),
            float(data['study_hours']),
            float(data['past_score']),
            int(data['assignments_submitted']),
            int(data['extracurricular'])
        ]])

        features_scaled = scaler.transform(features)
        predicted_grade = model.predict(features_scaled)[0]
        probability = model.predict_proba(features_scaled)[0].max()

        prediction = Prediction(
            student_id=data['student_id'],
            attendance=data['attendance'],
            study_hours=data['study_hours'],
            past_score=data['past_score'],
            assignments_submitted=data['assignments_submitted'],
            extracurricular=data['extracurricular'],
            predicted_grade=str(predicted_grade),
            probability=float(probability)
        )

        db.session.add(prediction)
        db.session.commit()

        return jsonify({
            'predicted_grade': str(predicted_grade),
            'probability': float(probability)
        }), 200

    except Exception as e:
        print("❌ Prediction Error:", str(e))
        return jsonify({'error': str(e)}), 500


# ===================== PREDICTION HISTORY =====================

@app.route('/api/predictions/<int:student_id>', methods=['GET'])
def get_predictions(student_id):
    try:
        predictions = Prediction.query.filter_by(student_id=student_id).all()

        return jsonify([{
            'id': p.id,
            'attendance': p.attendance,
            'study_hours': p.study_hours,
            'past_score': p.past_score,
            'assignments_submitted': p.assignments_submitted,
            'extracurricular': p.extracurricular,
            'predicted_grade': p.predicted_grade,
            'probability': p.probability,
            'created_at': p.created_at
        } for p in predictions]), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ===================== ADMIN =====================

@app.route('/api/admin/students', methods=['GET'])
def admin_students():
    students = Student.query.all()

    return jsonify([{
        'id': s.id,
        'username': s.username,
        'email': s.email,
        'contact': s.contact,
        'course': s.course,
        'year': s.year,
        'is_admin': s.is_admin
    } for s in students]), 200


# ===================== RUN =====================

if __name__ == '__main__':
    app.run(debug=True, port=5000)
