"""SIMORA API. Demo records are explicitly labelled; not for safety-critical decisions."""
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Optional
import csv, io, json, os, base64, hashlib, hmac, secrets
from fastapi import FastAPI, HTTPException, UploadFile, File, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel, Field

APP_VERSION = "0.5.0"
app = FastAPI(title="SIMORA Mining Risk Intelligence API", version=APP_VERSION, description="Earth Observation-first mining risk intelligence. Demo records are not live mine safety data.")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:4173", "http://127.0.0.1:4173"], allow_credentials=False, allow_methods=["GET", "POST", "PATCH", "OPTIONS"], allow_headers=["*"])
DATA_DIR = Path(__file__).parent / "data"
DATA_DIR.mkdir(exist_ok=True)
STATE_FILE = DATA_DIR / "workspace_state.json"

SEED_SITES = [
 {"id":"GDK-01","name":"Great Dyke North","lat":-19.04,"lon":29.68,"risk":82,"status":"critical","deformation":18.4,"velocity":3.7,"rainfall":74,"tailings":91,"soil_moisture":79,"confidence":93,"warning_hours":72,"trend":"accelerating","last_obs":"2026-10-08T08:40:00Z"},
 {"id":"GDK-02","name":"Great Dyke Central","lat":-19.21,"lon":29.94,"risk":61,"status":"elevated","deformation":9.2,"velocity":2.1,"rainfall":51,"tailings":68,"soil_moisture":63,"confidence":88,"warning_hours":72,"trend":"increasing","last_obs":"2026-10-08T08:35:00Z"},
 {"id":"MUT-01","name":"Mutare Mining Zone","lat":-18.98,"lon":32.67,"risk":34,"status":"watch","deformation":3.8,"velocity":0.8,"rainfall":38,"tailings":42,"soil_moisture":46,"confidence":84,"warning_hours":0,"trend":"stable","last_obs":"2026-10-08T08:10:00Z"},
 {"id":"KAD-01","name":"Kadoma West","lat":-18.34,"lon":29.90,"risk":17,"status":"normal","deformation":1.4,"velocity":0.2,"rainfall":21,"tailings":27,"soil_moisture":28,"confidence":81,"warning_hours":0,"trend":"stable","last_obs":"2026-10-08T07:55:00Z"},
 {"id":"BUL-01","name":"Bulawayo South","lat":-20.21,"lon":28.55,"risk":46,"status":"watch","deformation":6.7,"velocity":1.3,"rainfall":43,"tailings":55,"soil_moisture":51,"confidence":86,"warning_hours":0,"trend":"increasing","last_obs":"2026-10-08T08:20:00Z"},
]
PIPELINE = [
 {"id":"eo","name":"Earth Observation","status":"demo","owner":"EO ingestion","sources":["Sentinel-1 SAR / InSAR","Optical EO","Commercial EO"],"outputs":["coherence","LOS displacement","land-cover context"]},
 {"id":"ground","name":"Ground Data","status":"demo","owner":"Site telemetry","sources":["IoT sensors","Rainfall","Tailings condition"],"outputs":["rainfall load","soil moisture","asset condition"]},
 {"id":"processing","name":"Data Processing","status":"ready","owner":"Data engineering","sources":["Ingestion","Quality control","Temporal alignment"],"outputs":["clean observations","common timestamps","quality flags"]},
 {"id":"features","name":"Feature Extraction","status":"ready","owner":"EO analytics","sources":["Deformation","Velocity","Acceleration","Environmental loading"],"outputs":["risk features","trend features","anomaly flags"]},
 {"id":"risk","name":"Risk Engine / ML","status":"demo","owner":"Risk intelligence","sources":["EO features","Ground features","Historical baseline"],"outputs":["risk score","confidence","drivers"]},
 {"id":"index","name":"Composite Risk Index","status":"ready","owner":"Decision layer","sources":["Weighted model outputs"],"outputs":["0–100 score","severity class","risk ranking"]},
 {"id":"warning","name":"Early Warning","status":"demo","owner":"Operations","sources":["Thresholds","Trend detection","Confidence rules"],"outputs":["alert","evidence pack","recommended action"]},
]
DEFAULT_STATE = {"sites":SEED_SITES,"acknowledged_alerts":[],"ingested_observations":[],"audit_log":[],"settings":{"risk_threshold_watch":30,"risk_threshold_elevated":50,"risk_threshold_critical":75,"model_name":"SIMORA Composite Risk Engine (demonstration)","eo_provider":"Not connected","ground_provider":"Manual/demo input","auto_alerts":True}}
def load_state():
    if STATE_FILE.exists():
        try:
            stored=json.loads(STATE_FILE.read_text(encoding="utf-8")); return {**DEFAULT_STATE, **stored}
        except Exception: pass
    return json.loads(json.dumps(DEFAULT_STATE))
STATE=load_state()
def persist(): STATE_FILE.write_text(json.dumps(STATE, indent=2), encoding="utf-8")
def now(): return datetime.now(timezone.utc).isoformat()
def log(action, detail):
    STATE["audit_log"].insert(0,{"id":f"AUD-{int(datetime.now(timezone.utc).timestamp()*1000)}","time":now(),"action":action,"detail":detail,"data_mode":"DEMO / USER-ENTERED unless source-verified"})
    STATE["audit_log"]=STATE["audit_log"][:500]; persist()
def find_site(site_id):
    item=next((s for s in STATE["sites"] if s["id"]==site_id),None)
    if item is None: raise HTTPException(404, f"Site '{site_id}' was not found")
    return item
def classify(score):
    watch=float(STATE["settings"]["risk_threshold_watch"]); elevated=float(STATE["settings"]["risk_threshold_elevated"]); critical=float(STATE["settings"]["risk_threshold_critical"])
    if score>=critical:return "critical",72
    if score>=elevated:return "elevated",72
    if score>=watch:return "watch",0
    return "normal",0
class RiskRequest(BaseModel):
    deformation: float=Field(ge=0, description="LOS displacement magnitude in mm")
    velocity_change: float=Field(default=0,ge=0,description="Velocity magnitude in mm/day")
    rainfall: float=Field(default=0,ge=0,le=100)
    tailings: float=Field(default=0,ge=0,le=100)
    soil_moisture: float=Field(default=0,ge=0,le=100)
class ObservationInput(BaseModel):
    site_id: str
    layer: str=Field(min_length=2,max_length=80)
    observed_at: str=Field(min_length=4,max_length=80)
    value: float
    unit: str=Field(min_length=1,max_length=30)
    source: str=Field(min_length=2,max_length=120)
    data_mode: str=Field(default="mock",pattern="^(mock|manual|real)$")
    notes: str=""
class SiteCreate(BaseModel):
    id: str=Field(min_length=3,max_length=20,pattern="^[A-Za-z0-9-]+$")
    name: str=Field(min_length=3,max_length=100)
    lat: float=Field(ge=-90,le=90)
    lon: float=Field(ge=-180,le=180)
class SiteUpdate(BaseModel):
    deformation: Optional[float]=Field(default=None,ge=0)
    velocity: Optional[float]=Field(default=None,ge=0)
    rainfall: Optional[float]=Field(default=None,ge=0,le=100)
    tailings: Optional[float]=Field(default=None,ge=0,le=100)
    soil_moisture: Optional[float]=Field(default=None,ge=0,le=100)
    trend: Optional[str]=None

def recalculate(s):
    components={"deformation":min(s["deformation"]*4,100),"velocity":min(s["velocity"]*20,100),"environmental_loading":s["rainfall"],"tailings_condition":s["tailings"],"soil_moisture":s["soil_moisture"]}
    score=round(.40*components["deformation"]+.15*components["velocity"]+.15*components["environmental_loading"]+.20*components["tailings_condition"]+.10*components["soil_moisture"])
    status,warning=classify(score); s.update({"risk":score,"status":status,"warning_hours":warning,"confidence":max(50,min(95,round(100-(100-s["confidence"])*.15))),"last_obs":now()})
    return score,status,components

# --- Authentication and role-based access control ---
AUTH_FILE = DATA_DIR / "users.json"
JWT_SECRET = os.getenv("SIMORA_AUTH_SECRET", "CHANGE_THIS_SECRET_BEFORE_DEPLOYMENT_" + str(STATE_FILE.resolve()))
ADMIN_INVITE_CODE = os.getenv("SIMORA_ADMIN_INVITE_CODE", "")
TOKEN_HOURS = int(os.getenv("SIMORA_TOKEN_HOURS", "12"))
def load_users():
    if AUTH_FILE.exists():
        try: return json.loads(AUTH_FILE.read_text(encoding="utf-8"))
        except Exception: return []
    return []
USERS = load_users()
# Optional first-admin bootstrap: set SIMORA_BOOTSTRAP_ADMIN_EMAIL and SIMORA_BOOTSTRAP_ADMIN_PASSWORD before first launch.
if not USERS and os.getenv("SIMORA_BOOTSTRAP_ADMIN_EMAIL") and os.getenv("SIMORA_BOOTSTRAP_ADMIN_PASSWORD"):
    _email=os.environ["SIMORA_BOOTSTRAP_ADMIN_EMAIL"].strip().lower(); _password=os.environ["SIMORA_BOOTSTRAP_ADMIN_PASSWORD"]
    if len(_password)>=10:
        _salt,_digest=hash_password(_password); USERS.append({"id":"USR-"+secrets.token_hex(6).upper(),"name":os.getenv("SIMORA_BOOTSTRAP_ADMIN_NAME","SIMORA Administrator"),"email":_email,"role":"admin","salt":_salt,"password_hash":_digest,"active":True,"created_at":now()}); save_users()
def save_users(): AUTH_FILE.write_text(json.dumps(USERS, indent=2), encoding="utf-8")
def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 240000).hex()
    return salt, digest
def public_user(u): return {"id":u["id"],"name":u["name"],"email":u["email"],"role":u["role"],"active":u.get("active",True),"created_at":u["created_at"]}
def token_for(u):
    payload={"sub":u["id"],"email":u["email"],"role":u["role"],"exp":int((datetime.now(timezone.utc)+timedelta(hours=TOKEN_HOURS)).timestamp())}
    raw=base64.urlsafe_b64encode(json.dumps(payload,separators=(",",":")).encode()).decode().rstrip("=")
    sig=base64.urlsafe_b64encode(hmac.new(JWT_SECRET.encode(),raw.encode(),hashlib.sha256).digest()).decode().rstrip("=")
    return raw+"."+sig
def user_from_token(token):
    try:
        raw,sig=token.split(".",1); expected=base64.urlsafe_b64encode(hmac.new(JWT_SECRET.encode(),raw.encode(),hashlib.sha256).digest()).decode().rstrip("=")
        if not hmac.compare_digest(sig,expected): return None
        payload=json.loads(base64.urlsafe_b64decode(raw+"="*((4-len(raw)%4)%4)))
        if payload.get("exp",0)<int(datetime.now(timezone.utc).timestamp()): return None
        u=next((x for x in USERS if x["id"]==payload.get("sub") and x.get("active",True)),None)
        return u
    except Exception: return None
class AuthPayload(BaseModel):
    email: str=Field(min_length=5,max_length=254)
    password: str=Field(min_length=10,max_length=128)
class SignupPayload(AuthPayload):
    name: str=Field(min_length=2,max_length=100)
    role: str=Field(default="user",pattern="^(user|admin)$")
    admin_invite_code: str=""
class RolePayload(BaseModel): role: str=Field(pattern="^(user|admin)$")
@app.middleware("http")
async def auth_middleware(request: Request, call_next):
    path=request.url.path
    public=path in {"/", "/api/health", "/api/readiness", "/api/auth/signup", "/api/auth/login"} or path.startswith("/docs") or path.startswith("/openapi.json") or path.startswith("/redoc")
    if path.startswith("/api/") and not public and request.method != "OPTIONS":
        header=request.headers.get("authorization","")
        user=user_from_token(header[7:].strip()) if header.lower().startswith("bearer ") else None
        if not user: return JSONResponse(status_code=401,content={"detail":"Sign in required or session expired"})
        if path.startswith(("/api/settings", "/api/audit", "/api/admin/")) and user["role"]!="admin":
            return JSONResponse(status_code=403,content={"detail":"Administrator role required"})
        request.state.user=user
    return await call_next(request)
@app.post("/api/auth/signup", status_code=201)
def signup(payload: SignupPayload):
    email=payload.email.strip().lower()
    if any(u["email"]==email for u in USERS): raise HTTPException(409,"An account with this email already exists")
    role=payload.role
    if role=="admin" and (not ADMIN_INVITE_CODE or not hmac.compare_digest(payload.admin_invite_code,ADMIN_INVITE_CODE)):
        raise HTTPException(403,"Administrator registration requires a valid SIMORA_ADMIN_INVITE_CODE configured by the platform owner")
    salt,digest=hash_password(payload.password)
    u={"id":"USR-"+secrets.token_hex(6).upper(),"name":payload.name.strip(),"email":email,"role":role,"salt":salt,"password_hash":digest,"active":True,"created_at":now()}
    USERS.append(u); save_users(); log("user_signup",f"New {role} account created: {email}")
    return {"token":token_for(u),"user":public_user(u),"expires_in":TOKEN_HOURS*3600}
@app.post("/api/auth/login")
def login(payload: AuthPayload):
    email=payload.email.strip().lower(); u=next((x for x in USERS if x["email"]==email),None)
    if not u or not u.get("active",True): raise HTTPException(401,"Email or password is incorrect, or the account is disabled")
    _,digest=hash_password(payload.password,u["salt"])
    if not hmac.compare_digest(digest,u["password_hash"]): raise HTTPException(401,"Email or password is incorrect, or the account is disabled")
    log("user_login",f"Successful login: {email}")
    return {"token":token_for(u),"user":public_user(u),"expires_in":TOKEN_HOURS*3600}
@app.get("/api/auth/me")
def me(request: Request): return public_user(request.state.user)
@app.post("/api/auth/logout")
def logout(request: Request):
    log("user_logout",f"User logged out: {request.state.user['email']}")
    return {"ok":True,"message":"Signed out on this client. Delete the local token to end this session."}
@app.get("/api/admin/users")
def admin_users(): return [public_user(u) for u in USERS]
@app.patch("/api/admin/users/{user_id}/role")
def admin_set_role(user_id: str, payload: RolePayload, request: Request):
    target=next((u for u in USERS if u["id"]==user_id),None)
    if not target: raise HTTPException(404,"User not found")
    if target["id"]==request.state.user["id"] and payload.role!="admin": raise HTTPException(400,"You cannot remove your own administrator role")
    target["role"]=payload.role; save_users(); log("user_role_changed",f"{target['email']} role set to {payload.role}")
    return public_user(target)
@app.patch("/api/admin/users/{user_id}/active")
def admin_set_active(user_id: str, payload: dict, request: Request):
    target=next((u for u in USERS if u["id"]==user_id),None)
    if not target: raise HTTPException(404,"User not found")
    active=payload.get("active")
    if not isinstance(active,bool): raise HTTPException(422,"active must be true or false")
    if target["id"]==request.state.user["id"] and not active: raise HTTPException(400,"You cannot disable your own account")
    target["active"]=active; save_users(); log("user_active_changed",f"{target['email']} active={active}")
    return public_user(target)

@app.get("/")
def root(): return {"service":"SIMORA API","version":APP_VERSION,"docs":"/docs","health":"/api/health","data_mode":"demonstration seed + user-entered records"}
@app.get("/api/health")
def health(): return {"status":"healthy","service":"simora-api","version":APP_VERSION,"timestamp":now(),"storage":"local JSON persistence","data_mode":"mixed: seeded demo data + user-entered observations","live_sources_connected":False}
@app.get("/api/readiness")
def readiness(): return {"api":"ready","persistence":"ready","risk_engine":"demonstration model","real_eo_ingestion":"not connected","real_ground_telemetry":"not connected","authentication":"JWT bearer auth with user/admin roles","production_safety":"not approved","checks":[{"name":"API","status":"ready"},{"name":"Local persistence","status":"ready"},{"name":"Real Sentinel-1 ingestion","status":"not connected"},{"name":"Validated site model","status":"not configured"},{"name":"Authentication and role access","status":"ready"}]}
@app.get("/api/pipeline")
def pipeline(): return {"status":"demo-data / processing-ready","last_run":now(),"stages":PIPELINE}
@app.get("/api/sites")
def sites(): return STATE["sites"]
@app.post("/api/sites",status_code=201)
def create_site(payload:SiteCreate):
    if any(s["id"].lower()==payload.id.lower() for s in STATE["sites"]): raise HTTPException(409,"A site with this ID already exists")
    s={"id":payload.id.upper(),"name":payload.name,"lat":payload.lat,"lon":payload.lon,"risk":0,"status":"normal","deformation":0,"velocity":0,"rainfall":0,"tailings":0,"soil_moisture":0,"confidence":0,"warning_hours":0,"trend":"no baseline","last_obs":None,"data_mode":"no data — waiting for observations"}
    STATE["sites"].append(s); log("site_created",f"Added site {s['id']} ({s['name']}); no sensor/EO data attached."); persist(); return s
@app.get("/api/sites/{site_id}")
def site(site_id:str): return find_site(site_id)
@app.patch("/api/sites/{site_id}/observations")
def update_site(site_id:str,payload:SiteUpdate):
    s=find_site(site_id); updates=payload.model_dump(exclude_none=True)
    if not updates: raise HTTPException(400,"Provide at least one observation field")
    s.update(updates); score,status,components=recalculate(s); s["data_mode"]="manual user-entered observation; not independently verified"; log("site_observation_updated",f"Updated {site_id}: {', '.join(updates.keys())}; recomputed score {score} ({status})."); persist()
    return {"site":s,"risk":score,"status":status,"components":components,"data_mode":s["data_mode"],"warning":"Manual values are not independently verified and must not be used alone for mine-safety decisions."}
@app.get("/api/sites/{site_id}/insar")
def insar(site_id:str):
    s=find_site(site_id); base=s["deformation"]; factors=[.13,.15,.17,.25,.39,.59,1.0]
    return {"site_id":site_id,"unit":"mm","source":"SIMULATED series — not a live Sentinel-1 product","data_mode":"mock","series":[{"date":f"T-{6-i} obs","value":round(base*f,2)} for i,f in enumerate(factors)],"velocity_mm_day":s["velocity"],"note":"Replace with processed, georeferenced InSAR time series and provenance metadata."}
@app.get("/api/sites/{site_id}/observations")
def observations(site_id:str):
    s=find_site(site_id)
    layers=[{"id":"sar","name":"Sentinel-1 SAR / InSAR","type":"earth_observation","status":"mock","value":s["deformation"],"unit":"mm LOS displacement","quality":None,"data_mode":"mock — not live satellite data"},{"id":"optical","name":"Optical EO","type":"earth_observation","status":"not_connected","value":None,"unit":"scene condition","quality":None,"data_mode":"no data — connect an EO catalogue/provider"},{"id":"commercial","name":"Commercial EO","type":"earth_observation","status":"not_connected","value":None,"unit":"high-resolution follow-up","quality":None,"data_mode":"no provider credentials/tasking connection"},{"id":"rain","name":"Rainfall","type":"ground_context","status":"mock","value":s["rainfall"],"unit":"index %","quality":None,"data_mode":"mock/context index, not a calibrated sensor value"},{"id":"soil","name":"Soil moisture","type":"ground_context","status":"mock","value":s["soil_moisture"],"unit":"index %","quality":None,"data_mode":"mock/context index"},{"id":"tailings","name":"Tailings condition","type":"ground_context","status":"mock","value":s["tailings"],"unit":"index %","quality":None,"data_mode":"mock/context index"}]
    return {"site_id":site_id,"layers":layers,"user_entered_observations":[o for o in STATE["ingested_observations"] if o["site_id"]==site_id]}
@app.get("/api/sites/{site_id}/explain")
def explain(site_id:str):
    s=find_site(site_id); _,_,c=recalculate_view(s)
    drivers=[{"name":"InSAR deformation","value":c["deformation"],"raw":s["deformation"],"unit":"mm","weight":40},{"name":"Velocity / acceleration proxy","value":c["velocity"],"raw":s["velocity"],"unit":"mm/day","weight":15},{"name":"Environmental loading","value":c["environmental_loading"],"raw":s["rainfall"],"unit":"index %","weight":15},{"name":"Tailings condition","value":c["tailings_condition"],"raw":s["tailings"],"unit":"index %","weight":20},{"name":"Soil moisture","value":c["soil_moisture"],"raw":s["soil_moisture"],"unit":"index %","weight":10}]
    return {"site_id":site_id,"risk":s["risk"],"status":s["status"],"confidence":s["confidence"],"drivers":drivers,"model":"weighted demonstration rule — not validated ML","reason":"Composite score reflects the configured demonstration weights; investigate source observations and quality flags before interpreting this as operational risk.","recommended_action":"Treat as a triage cue only. Verify data and have the responsible geotechnical engineer/operator review site conditions."}
def recalculate_view(s):
    c={"deformation":min(s["deformation"]*4,100),"velocity":min(s["velocity"]*20,100),"environmental_loading":s["rainfall"],"tailings_condition":s["tailings"],"soil_moisture":s["soil_moisture"]}; return s["risk"],s["status"],c
@app.get("/api/sites/{site_id}/decision-brief")
def decision_brief(site_id:str):
    s=find_site(site_id); mode=s.get("data_mode","mock demo records")
    return {"site":s,"brief":{"situation":f"{s['name']} is classified {s['status'].upper()} (demo/manual risk score {s['risk']}/100).","evidence":[f"Displacement field: {s['deformation']} mm ({mode})",f"Trend field: {s['trend']}",f"Rainfall/context index: {s['rainfall']}%",f"Tailings/context index: {s['tailings']}%",f"Confidence field: {s['confidence']}%"],"decision":"Verify data and request qualified site review","window":f"{s['warning_hours']} hours (illustrative only)" if s['warning_hours'] else "No warning window configured","caveat":"This workspace contains mock and/or manually entered values. It is not a certified mine-safety warning system. Verify observations against real EO/ground data and require qualified engineering review."}}
@app.get("/api/alerts")
def alerts():
    result=[]
    for s in STATE["sites"]:
        if s["risk"]>=50:
            aid=f"ALT-{s['id']}"; ack=aid in STATE["acknowledged_alerts"]
            result.append({"id":aid,"site_id":s["id"],"site":s["name"],"severity":s["status"],"risk":s["risk"],"trigger":f"{s['deformation']} mm displacement field; {s['trend']} trend field","confidence":s["confidence"],"window_hours":s["warning_hours"],"state":"ACKNOWLEDGED" if ack else "OPEN","data_mode":s.get("data_mode","mock demonstration data")})
    return result
@app.post("/api/alerts/{alert_id}/acknowledge")
def acknowledge_alert(alert_id:str):
    valid={f"ALT-{s['id']}" for s in STATE["sites"] if s["risk"]>=50}
    if alert_id not in valid: raise HTTPException(404,"Alert not found or no longer active")
    if alert_id not in STATE["acknowledged_alerts"]: STATE["acknowledged_alerts"].append(alert_id)
    log("alert_acknowledged",f"Alert {alert_id} acknowledged by local workspace user."); return {"id":alert_id,"state":"ACKNOWLEDGED","message":"Acknowledgement recorded locally. This does not notify an external response team."}
@app.post("/api/risk/score")
def score(payload:RiskRequest):
    components={"deformation":min(payload.deformation*4,100),"velocity":min(payload.velocity_change*20,100),"environmental_loading":payload.rainfall,"tailings_condition":payload.tailings,"soil_moisture":payload.soil_moisture}
    value=round(.40*components["deformation"]+.15*components["velocity"]+.15*components["environmental_loading"]+.20*components["tailings_condition"]+.10*components["soil_moisture"]); status,warning=classify(value)
    return {"risk":value,"status":status,"early_warning_hours":warning,"components":components,"model":"SIMORA Composite Risk Engine v0.4 demonstration rule","data_mode":"calculation on supplied values; not validated prediction","warning":"Do not use as a standalone safety decision."}
@app.post("/api/observations")
def ingest_observation(payload:ObservationInput):
    find_site(payload.site_id)
    item={**payload.model_dump(),"id":f"OBS-{int(datetime.now(timezone.utc).timestamp()*1000)}","received_at":now(),"verification":"unverified user input"}
    STATE["ingested_observations"].insert(0,item); log("observation_ingested",f"{payload.layer} observation added for {payload.site_id} from {payload.source} ({payload.data_mode})."); persist(); return {"observation":item,"message":"Observation saved to local workspace. It is not automatically treated as validated model input."}
@app.post("/api/observations/csv")
async def import_csv(file:UploadFile=File(...)):
    if not file.filename.lower().endswith(".csv"): raise HTTPException(400,"Upload a .csv file")
    raw=(await file.read()).decode("utf-8-sig")
    reader=csv.DictReader(io.StringIO(raw)); required={"site_id","layer","observed_at","value","unit","source"}
    if not reader.fieldnames or not required.issubset(set(reader.fieldnames)): raise HTTPException(400,f"CSV must include columns: {', '.join(sorted(required))}")
    added=[]
    for row in reader:
        try:
            find_site(row["site_id"]); item={"id":f"OBS-{int(datetime.now(timezone.utc).timestamp()*1000)}-{len(added)}","site_id":row["site_id"],"layer":row["layer"],"observed_at":row["observed_at"],"value":float(row["value"]),"unit":row["unit"],"source":row["source"],"data_mode":row.get("data_mode") or "manual","notes":row.get("notes", ""),"received_at":now(),"verification":"unverified CSV import"}; added.append(item)
        except (ValueError,KeyError) as exc: raise HTTPException(400,f"Invalid CSV row: {exc}")
    STATE["ingested_observations"]=added+STATE["ingested_observations"]; log("csv_import",f"Imported {len(added)} unverified observation rows from {file.filename}."); persist(); return {"imported":len(added),"observations":added,"message":"Rows imported but not independently verified or automatically used as safety evidence."}
@app.get("/api/observations")
def list_observations(site_id:Optional[str]=None): return [o for o in STATE["ingested_observations"] if not site_id or o["site_id"]==site_id]
@app.get("/api/metrics")
def metrics():
    ss=STATE["sites"]; return {"sites_monitored":len(ss),"critical":sum(s["risk"]>=75 for s in ss),"elevated":sum(50<=s["risk"]<75 for s in ss),"watch":sum(30<=s["risk"]<50 for s in ss),"normal":sum(s["risk"]<30 for s in ss),"eo_observations_30d":None,"coverage":None,"pipeline_health":"API and local processing available","data_mode":"demo/manual; live EO source not connected"}
@app.get("/api/settings")
def settings(): return STATE["settings"]
@app.patch("/api/settings")
def update_settings(payload:dict):
    allowed={"risk_threshold_watch","risk_threshold_elevated","risk_threshold_critical","model_name","eo_provider","ground_provider","auto_alerts"}
    unknown=set(payload)-allowed
    if unknown: raise HTTPException(400,f"Unsupported setting(s): {', '.join(sorted(unknown))}")
    proposed={**STATE["settings"],**payload}
    thresholds=[float(proposed["risk_threshold_watch"]),float(proposed["risk_threshold_elevated"]),float(proposed["risk_threshold_critical"])]
    if not (0 <= thresholds[0] < thresholds[1] < thresholds[2] <= 100): raise HTTPException(422,"Thresholds must satisfy 0 ≤ watch < elevated < critical ≤ 100")
    STATE["settings"].update(payload); log("settings_updated",f"Updated settings: {', '.join(payload.keys())}"); persist(); return STATE["settings"]
@app.get("/api/audit")
def audit(): return STATE["audit_log"]
@app.get("/api/sites/{site_id}/evidence.json")
def export_evidence(site_id:str):
    s=find_site(site_id)
    return {"generated_at":now(),"site":s,"observations":[o for o in STATE["ingested_observations"] if o["site_id"]==site_id],"explanation":explain(site_id),"decision_brief":decision_brief(site_id),"provenance":{"data_mode":s.get("data_mode","seeded demonstration data"),"live_eo_connected":False,"warning":"Evidence package contains demo and/or unverified manual values. Not certified safety evidence."}}
@app.get("/api/export/sites.csv")
def export_sites():
    output=io.StringIO(); fields=["id","name","lat","lon","risk","status","deformation","velocity","rainfall","tailings","soil_moisture","confidence","trend","last_obs"]
    writer=csv.DictWriter(output,fieldnames=fields); writer.writeheader(); writer.writerows([{k:s.get(k) for k in fields} for s in STATE["sites"]]); output.seek(0)
    return StreamingResponse(iter([output.getvalue()]),media_type="text/csv",headers={"Content-Disposition":"attachment; filename=simora-sites-demo-export.csv"})
@app.get("/api/export/observations.csv")
def export_observations():
    output=io.StringIO(); fields=["id","site_id","layer","observed_at","value","unit","source","data_mode","verification","notes"]
    writer=csv.DictWriter(output,fieldnames=fields); writer.writeheader(); writer.writerows([{k:o.get(k) for k in fields} for o in STATE["ingested_observations"]]); output.seek(0)
    return StreamingResponse(iter([output.getvalue()]),media_type="text/csv",headers={"Content-Disposition":"attachment; filename=simora-observations.csv"})
