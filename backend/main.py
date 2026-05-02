from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import joblib
import math
import io
import base64
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import cm
from mpl_toolkits.mplot3d import Axes3D

app = FastAPI(title="Fuselage Analysis API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model    = joblib.load("ml/saved_model/model.pkl")
scaler_X = joblib.load("ml/saved_model/scaler_X.pkl")
scaler_y = joblib.load("ml/saved_model/scaler_y.pkl")
TARGETS  = joblib.load("ml/saved_model/targets.pkl")

MAT_MAP = {'Aluminum': 0, 'Titanium': 1, 'Steel': 2, 'CFRP': 3}
MAT_PROPS = {
    'Aluminum': {'E': 71.7,  'nu': 0.33, 'sigma_y': 503},
    'Titanium': {'E': 114.0, 'nu': 0.34, 'sigma_y': 880},
    'Steel':    {'E': 200.0, 'nu': 0.30, 'sigma_y': 550},
    'CFRP':     {'E': 135.0, 'nu': 0.30, 'sigma_y': 600},
}

class InputData(BaseModel):
    material:  str
    radius:    float
    thickness: float
    delta_P:   float
    sigma_y:   float = None
    E:         float = None
    nu:        float = None

@app.get("/")
def root():
    return {"status": "Fuselage Analysis API running"}

@app.post("/api/analyze")
def analyze(data: InputData):
    props   = MAT_PROPS[data.material]
    E       = data.E       or props['E']
    nu      = data.nu      or props['nu']
    sigma_y = data.sigma_y or props['sigma_y']
    r       = data.radius
    t       = data.thickness
    dP_kPa  = data.delta_P
    dP_MPa  = dP_kPa * 0.001
    E_MPa   = E * 1000
    n_ramp  = 10

    # LINEAR
    sigma_h  = (dP_MPa * r) / t
    sigma_z  = (dP_MPa * r) / (2 * t)
    u        = (dP_MPa * r**2) / (E_MPa * t)
    sigma_vm = math.sqrt(sigma_h**2 - sigma_h*sigma_z + sigma_z**2)
    SF_yield = sigma_y / sigma_h

    # BUCKLING
    P_cr_MPa      = 0.605 * E_MPa * (t/r)**2 / math.sqrt(1 - nu**2)
    P_cr_kPa      = P_cr_MPa * 1000
    SF_buckle     = P_cr_kPa / dP_kPa
    buckle_margin = P_cr_kPa - dP_kPa

    if P_cr_kPa < dP_kPa:
        failure_mode = "BUCKLED"
    elif sigma_h > sigma_y:
        failure_mode = "YIELDED"
    else:
        failure_mode = "SAFE"

    fails_first = "Buckling" if P_cr_kPa < sigma_y * t / (r * 0.001) else "Yielding"

    # NONLINEAR
    eps_e  = sigma_h / E_MPa
    eps_p  = 0.002 * (sigma_h / sigma_y) ** n_ramp
    eps_nl = eps_e + eps_p

    # PRESSURE SWEEP
    pressures   = list(range(10, 201, 5))
    hoop_linear = [(p * 0.001 * r) / t for p in pressures]

    hoop_nonlinear = []
    for p in pressures:
        sh = (p * 0.001 * r) / t
        if sh < sigma_y * 0.7:
            ep   = 0.002 * (sh / sigma_y) ** n_ramp
            corr = 1.0 + ep * 20
            hoop_nonlinear.append(round(sh * corr, 3))
        elif sh < sigma_y:
            ratio = (sh - sigma_y * 0.7) / (sigma_y * 0.3)
            corr  = 1.0 + ratio * 0.12
            hoop_nonlinear.append(round(sh * corr, 3))
        else:
            hoop_nonlinear.append(round(sigma_y * 1.02, 3))

    buckle_line = []
    for p in pressures:
        if p >= P_cr_kPa:
            sh = (p * 0.001 * r) / t
            buckle_line.append(round(sh, 3))
        else:
            buckle_line.append(None)

    disp_vs_p = [round((p * 0.001 * r**2) / (E_MPa * t), 4) for p in pressures]

    # STRESS-STRAIN RAMBERG-OSGOOD
    strains          = [round(i * 0.0001, 5) for i in range(1, 101)]
    stress_elastic   = [round(e * E_MPa, 2) for e in strains]
    stress_nonlinear = []
    for e in strains:
        s_linear = e * E_MPa
        if s_linear <= sigma_y:
            s = s_linear
            for _ in range(20):
                f  = s / E_MPa + 0.002 * (s / sigma_y)**n_ramp - e
                df = 1 / E_MPa + 0.002 * n_ramp * (s**(n_ramp-1)) / (sigma_y**n_ramp)
                s  = s - f / (df + 1e-12)
                s  = max(0, min(s, sigma_y))
            stress_nonlinear.append(round(s, 2))
        else:
            stress_nonlinear.append(round(sigma_y, 2))

    # ML PREDICTION
    mat_code   = MAT_MAP[data.material]
    X_input    = np.array([[mat_code, E, nu, r, t, dP_kPa, sigma_y]])
    X_scaled   = scaler_X.transform(X_input)
    y_scaled   = model.predict(X_scaled)
    y_pred     = scaler_y.inverse_transform(y_scaled)[0]
    ml_results = dict(zip(TARGETS, y_pred.tolist()))

    analytical = {
        'hoop_stress':    sigma_h,
        'long_stress':    sigma_z,
        'displacement':   u,
        'P_critical_kPa': P_cr_kPa,
    }
    ml_errors = {}
    for k, av in analytical.items():
        mv = ml_results.get(k, 0)
        ml_errors[k] = round(abs(mv - av) / (av + 1e-10) * 100, 2)

    return {
        "linear": {
            "hoop_stress":        round(sigma_h, 3),
            "long_stress":        round(sigma_z, 3),
            "displacement":       round(u, 4),
            "von_mises":          round(sigma_vm, 3),
            "SF_yield":           round(SF_yield, 3),
            "plastic_collapse_P": round(sigma_y * t / r / 0.001, 2),
        },
        "buckling": {
            "P_critical_kPa": round(P_cr_kPa, 2),
            "SF_buckle":      round(SF_buckle, 3),
            "buckle_margin":  round(buckle_margin, 2),
            "failure_mode":   failure_mode,
            "fails_first":    fails_first,
        },
        "nonlinear": {
            "eps_nonlinear": round(eps_nl, 6),
            "eps_elastic":   round(eps_e, 6),
            "eps_plastic":   round(eps_p, 6),
        },
        "ml":        ml_results,
        "ml_errors": ml_errors,
        "graphs": {
            "pressures":        pressures,
            "hoop_linear":      [round(v, 3) for v in hoop_linear],
            "hoop_nonlinear":   [round(v, 3) for v in hoop_nonlinear],
            "buckle_line":      buckle_line,
            "disp_vs_p":        [round(v, 4) for v in disp_vs_p],
            "strains":          strains,
            "stress_elastic":   stress_elastic,
            "stress_nonlinear": stress_nonlinear,
        },
        "inputs": {
            "material":  data.material,
            "E":         E,
            "nu":        nu,
            "radius":    r,
            "thickness": t,
            "delta_P":   dP_kPa,
            "sigma_y":   sigma_y,
        }
    }


@app.post("/api/visualize")
def visualize(data: InputData):
    props   = MAT_PROPS[data.material]
    E_MPa   = (data.E or props['E']) * 1000
    nu      = data.nu or props['nu']
    r       = data.radius
    t       = data.thickness
    dP_MPa  = data.delta_P * 0.001
    sigma_h = (dP_MPa * r) / t

    # Buckling check
    P_cr_MPa   = 0.605 * E_MPa * (t/r)**2 / math.sqrt(1 - nu**2)
    P_cr_kPa   = P_cr_MPa * 1000
    is_buckled = data.delta_P >= P_cr_kPa

    # Aspect ratio changes with radius — longer fuselage for larger radius
    aspect = min(max(r / 800, 1.2), 3.5)

    fig = plt.figure(figsize=(7, 3.5), facecolor='#080e17')
    ax  = fig.add_subplot(111, projection='3d')
    ax.set_facecolor('#080e17')
    fig.patch.set_facecolor('#080e17')

    theta  = np.linspace(0, 2 * np.pi, 80)
    z_vals = np.linspace(0, 1, 40)
    T, Z   = np.meshgrid(theta, z_vals)

    # Stress pattern changes with inputs
    if is_buckled:
        # Buckled — irregular stress concentrations visible
        stress = sigma_h * (
            0.5
            + 0.25 * np.sin(np.pi * Z)
            + 0.25 * np.abs(np.sin(3 * T)) * np.cos(np.pi * Z)
        )
    else:
        # Safe — smooth axial gradient (realistic pressurized cylinder)
        stress = sigma_h * (0.55 + 0.45 * np.sin(np.pi * Z))

    X_cyl = np.cos(T)
    Y_cyl = np.sin(T)
    Z_cyl = Z * aspect

    norm   = plt.Normalize(stress.min(), stress.max())
    colors = cm.jet(norm(stress))

    ax.plot_surface(
        X_cyl, Y_cyl, Z_cyl,
        facecolors=colors,
        alpha=0.95,
        linewidth=0,
        antialiased=True,
        shade=False,
    )

    # End rings
    theta_cap = np.linspace(0, 2 * np.pi, 80)
    ax.plot(np.cos(theta_cap), np.sin(theta_cap), 0,
            color='#3a6a8a', linewidth=0.8)
    ax.plot(np.cos(theta_cap), np.sin(theta_cap), aspect,
            color='#f85149' if is_buckled else '#3fb950',
            linewidth=1.2)

    # Status text on figure
    status_color = '#f85149' if is_buckled else '#3fb950'
    status_text  = f'⚠ BUCKLED' if is_buckled else '✓ SAFE'
    fig.text(
        0.02, 0.96,
        f'σh = {sigma_h:.1f} MPa   Pcr = {P_cr_kPa:.0f} kPa   {status_text}',
        color=status_color,
        fontsize=7,
        fontfamily='monospace',
        va='top',
    )

    ax.set_xlim([-1.3, 1.3])
    ax.set_ylim([-1.3, 1.3])
    ax.set_zlim([0, aspect])
    ax.set_axis_off()
    ax.view_init(elev=20, azim=-50)
    ax.set_box_aspect([1, 1, aspect * 0.55])

    sm = cm.ScalarMappable(cmap='jet', norm=norm)
    sm.set_array([])
    cbar = fig.colorbar(
        sm, ax=ax,
        shrink=0.55, pad=0.01,
        orientation='vertical',
        fraction=0.03,
    )
    cbar.set_label('Hoop Stress (MPa)', color='#8b949e', fontsize=7, labelpad=4)
    cbar.ax.yaxis.set_tick_params(color='#8b949e', labelsize=6)
    plt.setp(cbar.ax.yaxis.get_ticklabels(), color='#8b949e')
    cbar.ax.set_facecolor('#080e17')

    plt.tight_layout(pad=0.2)

    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=130,
                facecolor='#080e17', bbox_inches='tight')
    plt.close()
    buf.seek(0)
    img_b64 = base64.b64encode(buf.read()).decode('utf-8')

    return {"image": f"data:image/png;base64,{img_b64}"}