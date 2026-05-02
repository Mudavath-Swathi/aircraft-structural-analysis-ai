import numpy as np
import pandas as pd
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_percentage_error
import joblib
import os

# ── Load dataset ──────────────────────────────────────────
df = pd.read_csv('ml/dataset.csv')
print(f"Loaded {len(df)} samples")

# Encode material as number
mat_map = {'Aluminum': 0, 'Titanium': 1, 'Steel': 2, 'CFRP': 3}
df['mat_code'] = df['material'].map(mat_map)

# ── Features and Targets ──────────────────────────────────
FEATURES = ['mat_code', 'E_GPa', 'nu', 'radius_mm',
            'thickness_mm', 'delta_P_kPa', 'sigma_y_MPa']

TARGETS = ['hoop_stress', 'long_stress', 'displacement',
           'von_mises', 'SF_yield', 'P_critical_kPa',
           'SF_buckle', 'eps_nonlinear']

X = df[FEATURES].values
y = df[TARGETS].values

# ── Train / Test Split ────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
print(f"Train: {len(X_train)} | Test: {len(X_test)}")

# ── Scale features ────────────────────────────────────────
scaler_X = StandardScaler()
scaler_y = StandardScaler()

X_train_s = scaler_X.fit_transform(X_train)
X_test_s  = scaler_X.transform(X_test)

y_train_s = scaler_y.fit_transform(y_train)
y_test_s  = scaler_y.transform(y_test)

# ── Neural Network ────────────────────────────────────────
print("\nTraining neural network...")
model = MLPRegressor(
    hidden_layer_sizes=(128, 64, 32),
    activation='relu',
    solver='adam',
    max_iter=500,
    learning_rate_init=0.001,
    random_state=42,
    verbose=False,
    early_stopping=True,
    validation_fraction=0.1,
    n_iter_no_change=20,
)

model.fit(X_train_s, y_train_s)
print("Training complete!")

# ── Evaluate ──────────────────────────────────────────────
y_pred_s = model.predict(X_test_s)
y_pred   = scaler_y.inverse_transform(y_pred_s)

print("\n── Model Performance ──────────────────────────")
for i, target in enumerate(TARGETS):
    r2   = r2_score(y_test[:, i], y_pred[:, i])
    mape = mean_absolute_percentage_error(
               y_test[:, i], y_pred[:, i]) * 100
    print(f"{target:<20} R²: {r2:.4f}   Error: {mape:.2f}%")

overall_r2 = r2_score(y_test, y_pred, multioutput='uniform_average')
print(f"\nOverall R²: {overall_r2:.4f}")

# ── Save model ────────────────────────────────────────────
os.makedirs('ml/saved_model', exist_ok=True)
joblib.dump(model,    'ml/saved_model/model.pkl')
joblib.dump(scaler_X, 'ml/saved_model/scaler_X.pkl')
joblib.dump(scaler_y, 'ml/saved_model/scaler_y.pkl')
joblib.dump(FEATURES, 'ml/saved_model/features.pkl')
joblib.dump(TARGETS,  'ml/saved_model/targets.pkl')

print("\nModel saved to ml/saved_model/")
print("Files: model.pkl, scaler_X.pkl, scaler_y.pkl")

# ── Quick sanity check ────────────────────────────────────
print("\n── Sanity Check (AL-7075, r=2000, t=3.5, dP=55.2) ──")
sample = np.array([[0, 71.7, 0.33, 2000, 3.5, 55.2, 503]])
s_scaled = scaler_X.transform(sample)
pred_scaled = model.predict(s_scaled)
pred = scaler_y.inverse_transform(pred_scaled)[0]

for name, val in zip(TARGETS, pred):
    print(f"  {name:<20}: {val:.4f}")