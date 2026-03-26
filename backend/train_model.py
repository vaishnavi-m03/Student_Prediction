import pandas as pd
import pickle # For saving and loading the model
import os 
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

print("🔍 Debug: Finding CSV file...")

# ===============================
# FIND CSV FILE (JUPYTER SAFE)
# ===============================
BASE_DIR = os.getcwd()

possible_paths = [
    os.path.join(BASE_DIR, 'StudentsPerformance.csv'),
    os.path.join(BASE_DIR, '..', 'StudentsPerformance.csv'),
    os.path.join(BASE_DIR, '..', '..', 'StudentsPerformance.csv')
]

CSV_PATH = None
for path in possible_paths:
    if os.path.exists(path):
        CSV_PATH = path
        break

if CSV_PATH is None:
    raise FileNotFoundError("❌ StudentsPerformance.csv not found")

print(f"✅ CSV FOUND AT: {CSV_PATH}")
