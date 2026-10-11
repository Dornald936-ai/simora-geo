import copy
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import main as simora
from fastapi.testclient import TestClient


def setup_function():
    simora.STATE = copy.deepcopy(simora.DEFAULT_STATE)
    simora.USERS.clear()

def authenticated_client(role='user'):
    client = TestClient(simora.app)
    simora.ADMIN_INVITE_CODE = 'test-admin-invite'
    payload = {'name':'Test User','email':f'{role}@example.com','password':'Valid-Test-Password-123','role':role}
    if role == 'admin': payload['admin_invite_code'] = 'test-admin-invite'
    result = client.post('/api/auth/signup', json=payload)
    assert result.status_code == 201, result.text
    client.headers.update({'Authorization': 'Bearer ' + result.json()['token']})
    return client


def test_health_and_readiness():
    client = TestClient(simora.app)
    assert client.get('/api/health').status_code == 200
    readiness = client.get('/api/readiness').json()
    assert readiness['real_eo_ingestion'] == 'not connected'


def test_risk_score_has_explicit_demo_label():
    client = authenticated_client()
    response = client.post('/api/risk/score', json={
        'deformation': 18.4, 'velocity_change': 3.7,
        'rainfall': 74, 'tailings': 91, 'soil_moisture': 79,
    })
    assert response.status_code == 200
    assert 0 <= response.json()['risk'] <= 100
    assert response.json()['data_mode'] == 'calculation on supplied values; not validated prediction'


def test_observation_ingestion_and_persistence(tmp_path, monkeypatch):
    monkeypatch.setattr(simora, 'STATE_FILE', tmp_path / 'workspace_state.json')
    client = authenticated_client()
    response = client.post('/api/observations', json={
        'site_id':'GDK-01','layer':'rainfall','observed_at':'2026-10-09T10:00:00Z',
        'value':22.5,'unit':'mm','source':'test sensor','data_mode':'manual','notes':'test record'
    })
    assert response.status_code == 200
    assert response.json()['observation']['verification'] == 'unverified user input'
    assert (tmp_path / 'workspace_state.json').exists()
    assert len(client.get('/api/observations').json()) == 1


def test_settings_threshold_validation():
    client = authenticated_client('admin')
    bad = client.patch('/api/settings', json={'risk_threshold_watch':80,'risk_threshold_elevated':50})
    assert bad.status_code == 422
    good = client.patch('/api/settings', json={'risk_threshold_watch':25,'risk_threshold_elevated':55,'risk_threshold_critical':80})
    assert good.status_code == 200


def test_evidence_export_and_alert_acknowledgement():
    client = authenticated_client()
    evidence = client.get('/api/sites/GDK-01/evidence.json')
    assert evidence.status_code == 200
    assert evidence.json()['provenance']['live_eo_connected'] is False
    ack = client.post('/api/alerts/ALT-GDK-01/acknowledge')
    assert ack.status_code == 200
    assert ack.json()['state'] == 'ACKNOWLEDGED'


def test_auth_required_and_admin_rbac():
    client = TestClient(simora.app)
    assert client.get('/api/sites').status_code == 401
    user = authenticated_client('user')
    assert user.get('/api/sites').status_code == 200
    assert user.get('/api/settings').status_code == 403
    assert user.get('/api/admin/users').status_code == 403
    admin = authenticated_client('admin')
    assert admin.get('/api/admin/users').status_code == 200

def test_login_rejects_wrong_password():
    client = TestClient(simora.app)
    simora.ADMIN_INVITE_CODE = 'test-admin-invite'
    assert client.post('/api/auth/signup', json={'name':'Test User','email':'person@example.com','password':'Valid-Test-Password-123'}).status_code == 201
    assert client.post('/api/auth/login', json={'email':'person@example.com','password':'Wrong-Password-123'}).status_code == 401
