import numpy as np
import pandas as pd

np.random.seed(42)
N = 50000

materials = {
    'Aluminum': {'E': 71.7,  'nu': 0.33},
    'Titanium': {'E': 114.0, 'nu': 0.34},
    'Steel':    {'E': 200.0, 'nu': 0.30},
    'CFRP':     {'E': 135.0, 'nu': 0.30},
}

mat_names = list(materials.keys())
mat_idx = np.random.randint(0, 4, N)

E  = np.array([materials[mat_names[i]]['E']  for i in mat_idx])  # GPa
nu = np.array([materials[mat_names[i]]['nu'] for i in mat_idx])

r       = np.random.uniform(1500, 3500, N)  # mm
t       = np.random.uniform(1.0,  6.0,  N)  # mm
dP_kPa  = np.random.uniform(10,   100,  N)  # kPa (user input)
sigma_y = np.random.uniform(200,  600,  N)  # MPa

# Unit conversions — everything in MPa and mm
E_MPa  = E * 1000          # MPa
dP_MPa = dP_kPa * 0.001   # kPa → MPa  (1 kPa = 0.001 MPa)

# LINEAR OUTPUTS — thin walled cylinder
# sigma = P*r/t  (MPa * mm / mm = MPa) ✓
sigma_h  = (dP_MPa * r) / t                          # MPa hoop
sigma_z  = (dP_MPa * r) / (2 * t)                   # MPa longitudinal
u        = (dP_MPa * r**2) / (E_MPa * t)            # mm radial displacement
sigma_vm = np.sqrt(sigma_h**2 - sigma_h*sigma_z + sigma_z**2)  # MPa
SF_yield = sigma_y / sigma_h

# BUCKLING — Batdorf classical formula
# P_cr = 0.605 * E * (t/r)^2  in MPa, then convert to kPa
P_cr_MPa  = 0.605 * E_MPa * (t / r)**2 / np.sqrt(1 - nu**2)
P_cr_kPa  = P_cr_MPa * 1000   # MPa → kPa to compare with dP_kPa
SF_buckle = P_cr_kPa / dP_kPa

# NONLINEAR — Ramberg-Osgood (all in MPa, dimensionless strain)
n_ramp        = 10
eps_elastic   = sigma_h / E_MPa                         # dimensionless
eps_plastic   = 0.002 * (sigma_h / sigma_y) ** n_ramp  # dimensionless
eps_nonlinear = eps_elastic + eps_plastic               # total strain

# FAILURE MODE
failure_mode = np.where(
    P_cr_kPa < dP_kPa, 'Buckled',
    np.where(sigma_h > sigma_y, 'Yielded', 'Safe')
)

df = pd.DataFrame({
    'material':      [mat_names[i] for i in mat_idx],
    'E_GPa':         E,
    'nu':            nu,
    'radius_mm':     r,
    'thickness_mm':  t,
    'delta_P_kPa':   dP_kPa,
    'sigma_y_MPa':   sigma_y,
    'hoop_stress':   sigma_h,
    'long_stress':   sigma_z,
    'displacement':  u,
    'von_mises':     sigma_vm,
    'SF_yield':      np.clip(SF_yield, 0, 100),
    'P_critical_kPa': P_cr_kPa,
    'SF_buckle':     np.clip(SF_buckle, 0, 100),
    'eps_nonlinear': eps_nonlinear,
    'failure_mode':  failure_mode,
})

df = df.replace([np.inf, -np.inf], np.nan).dropna()
df.to_csv('ml/dataset.csv', index=False)

print(f"Dataset saved: {len(df)} samples")
print(f"\nFailure mode distribution:")
print(df['failure_mode'].value_counts())
print(f"\nKey stats (check these make sense):")
print(df[['hoop_stress','displacement','P_critical_kPa','eps_nonlinear','SF_buckle']].describe().round(4))