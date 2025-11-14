from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import hashlib
import json
from datetime import datetime
from functools import wraps
import os
from dotenv import load_dotenv
from pathlib import Path

# web3.py
from web3 import Web3
from web3.datastructures import AttributeDict
from eth_account import Account

app = Flask(__name__)
# Enable CORS for all routes
CORS(app, resources={r"/api/*": {"origins": "*"}})

DATABASE = "pharmachain.db"
dotenv_path = Path(__file__).parent / '.env'
load_dotenv(dotenv_path)

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database with required tables"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            organization TEXT NOT NULL,
            license_number TEXT NOT NULL,
            role TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

# -------------------- Web3 / Sepolia config --------------------
SEPOLIA_RPC_URL = os.getenv("SEPOLIA_RPC_URL", "")
PHARMCHAIN_ADDRESS = os.getenv("PHARMCHAIN_ADDRESS", "")
SIGNER_PRIVATE_KEY = os.getenv("SEPOLIA_PRIVATE_KEY", "")
CHAIN_ID = int(os.getenv("WEB3_CHAIN_ID", "11155111"))  # Sepolia default

PHARMCHAIN_ABI = [
    {
        "inputs": [
            {"internalType": "string", "name": "_name", "type": "string"},
            {"internalType": "string", "name": "_manufacturer", "type": "string"},
            {"internalType": "string", "name": "_batchNumber", "type": "string"},
            {"internalType": "string", "name": "_activeIngredient", "type": "string"},
            {"internalType": "uint256", "name": "_quantity", "type": "uint256"},
            {"internalType": "uint256", "name": "_manufacturingDate", "type": "uint256"},
            {"internalType": "uint256", "name": "_expiryDate", "type": "uint256"},
            {"internalType": "string", "name": "_qualityCheckStatus", "type": "string"}
        ],
        "name": "addDrug",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "uint256", "name": "_id", "type": "uint256"},
            {"internalType": "string", "name": "_distributorName", "type": "string"},
            {"internalType": "string", "name": "_shipmentId", "type": "string"},
            {"internalType": "string", "name": "_carrierName", "type": "string"},
            {"internalType": "string", "name": "_destination", "type": "string"}
        ],
        "name": "transferToDistributor",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "uint256", "name": "_id", "type": "uint256"},
            {"internalType": "string", "name": "_pharmacyName", "type": "string"}
        ],
        "name": "transferToPharmacy",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {"internalType": "uint256", "name": "_id", "type": "uint256"},
            {"internalType": "string", "name": "_prescriptionId", "type": "string"},
            {"internalType": "string", "name": "_patientId", "type": "string"},
            {"internalType": "string", "name": "_doctorName", "type": "string"}
        ],
        "name": "markAsSold",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "_id", "type": "uint256"}],
        "name": "verifyDrug",
        "outputs": [
            {
                "components": [
                    {"internalType": "uint256", "name": "id", "type": "uint256"},
                    {"internalType": "string", "name": "name", "type": "string"},
                    {"internalType": "string", "name": "manufacturer", "type": "string"},
                    {"internalType": "string", "name": "batchNumber", "type": "string"},
                    {"internalType": "string", "name": "activeIngredient", "type": "string"},
                    {"internalType": "uint256", "name": "quantity", "type": "uint256"},
                    {"internalType": "uint256", "name": "manufacturingDate", "type": "uint256"},
                    {"internalType": "uint256", "name": "expiryDate", "type": "uint256"},
                    {"internalType": "string", "name": "qualityCheckStatus", "type": "string"},
                    {"internalType": "string", "name": "distributor", "type": "string"},
                    {"internalType": "string", "name": "shipmentId", "type": "string"},
                    {"internalType": "string", "name": "carrierName", "type": "string"},
                    {"internalType": "string", "name": "destination", "type": "string"},
                    {"internalType": "string", "name": "pharmacy", "type": "string"},
                    {"internalType": "string", "name": "prescriptionId", "type": "string"},
                    {"internalType": "string", "name": "patientId", "type": "string"},
                    {"internalType": "string", "name": "doctorName", "type": "string"},
                    {"internalType": "string", "name": "status", "type": "string"},
                    {"internalType": "uint256", "name": "timestamp", "type": "uint256"}
                ],
                "internalType": "struct PharmaChain.Drug",
                "name": "",
                "type": "tuple"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "drugCount",
        "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
        "stateMutability": "view",
        "type": "function"
    }
]

w3 = None
contract = None
signer = None

def init_web3():
    global w3, contract, signer
    if not SEPOLIA_RPC_URL or not PHARMCHAIN_ADDRESS or not SIGNER_PRIVATE_KEY:
        print("[web3] Missing WEB3_RPC_URL, PHARMCHAIN_ADDRESS or WEB3_PRIVATE_KEY env vars")
        return
    w3 = Web3(Web3.HTTPProvider(SEPOLIA_RPC_URL))
    if not w3.is_connected():
        print("[web3] Failed to connect to RPC")
        return
    signer = Account.from_key(SIGNER_PRIVATE_KEY)
    contract = w3.eth.contract(address=Web3.to_checksum_address(PHARMCHAIN_ADDRESS), abi=PHARMCHAIN_ABI)
    print(f"[web3] Connected. Contract @ {PHARMCHAIN_ADDRESS}")

def send_tx(fn):
    if not w3 or not contract or not signer:
        raise RuntimeError("Web3 not initialized. Set env and restart server.")
    nonce = w3.eth.get_transaction_count(signer.address)
    tx = fn.build_transaction({
        'from': signer.address,
        'nonce': nonce,
        'chainId': CHAIN_ID,
        'gas': 1_000_000,
        'maxFeePerGas': w3.to_wei('30', 'gwei'),
        'maxPriorityFeePerGas': w3.to_wei('1', 'gwei')
    })
    signed = w3.eth.account.sign_transaction(tx, private_key=SIGNER_PRIVATE_KEY)
    tx_hash = w3.eth.send_raw_transaction(signed.raw_transaction)
    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    receipt_dict = to_serializable(receipt)
    return tx_hash.hex(), receipt_dict

def to_serializable(val):
    if isinstance(val, bytes):
        return val.hex()
    if isinstance(val, AttributeDict):
        return {k: to_serializable(v) for k, v in val.items()}
    if isinstance(val, dict):
        return {k: to_serializable(v) for k, v in val.items()}
    if isinstance(val, list):
        return [to_serializable(v) for v in val]
    return val

def hash_password(password):
    """Hash password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password, password_hash):
    """Verify password against hash"""
    return hash_password(password) == password_hash

@app.route('/api/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['fullName', 'email', 'licenseNumber', 'organization', 'role', 'password']
        if not all(field in data for field in required_fields):
            return jsonify({'message': 'Missing required fields'}), 400
        
        # Validate role
        valid_roles = ['manufacturer', 'distributor', 'pharmacist', 'regulator']
        if data['role'] not in valid_roles:
            return jsonify({'message': 'Invalid role'}), 400
        
        # Hash password
        password_hash = hash_password(data['password'])
        
        conn = get_db()
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                INSERT INTO users (full_name, email, organization, license_number, role, password_hash)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                data['fullName'],
                data['email'],
                data['organization'],
                data['licenseNumber'],
                data['role'],
                password_hash
            ))
            conn.commit()
            
            user_id = cursor.lastrowid
            
            return jsonify({
                'message': 'Registration successful',
                'user_id': user_id,
                'email': data['email'],
                'role': data['role']
            }), 201
            
        except sqlite3.IntegrityError as e:
            conn.rollback()
            if 'email' in str(e):
                return jsonify({'message': 'Email already registered'}), 409
            return jsonify({'message': 'Registration failed'}), 400
        finally:
            conn.close()
            
    except Exception as e:
        print(f"[v0] Registration error: {str(e)}")
        return jsonify({'message': 'Server error during registration'}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json()
        
        if not data.get('email') or not data.get('password'):
            return jsonify({'message': 'Email and password required'}), 400
        
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM users WHERE email = ?', (data['email'],))
        user = cursor.fetchone()
        conn.close()
        
        if not user or not verify_password(data['password'], user['password_hash']):
            return jsonify({'message': 'Invalid email or password'}), 401
        
        return jsonify({
            'message': 'Login successful',
            'user_id': user['id'],
            'email': user['email'],
            'role': user['role'],
            'full_name': user['full_name'],
            'organization': user['organization']
        }), 200
        
    except Exception as e:
        print(f"[v0] Login error: {str(e)}")
        return jsonify({'message': 'Server error during login'}), 500

@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """Get user details"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, full_name, email, organization, license_number, role, created_at
            FROM users WHERE id = ?
        ''', (user_id,))
        
        user = cursor.fetchone()
        conn.close()
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        return jsonify(dict(user)), 200
        
    except Exception as e:
        print(f"[v0] Get user error: {str(e)}")
        return jsonify({'message': 'Server error'}), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    status = 'ok'
    try:
        if w3 and w3.is_connected():
            status = 'ok:web3'
    except Exception:
        pass
    return jsonify({'status': status}), 200

# --------------- Blockchain endpoints (web3.py) ---------------
@app.route('/api/chain/add_drug', methods=['POST'])
def api_add_drug():
    """Manufacturer: Add a new drug batch"""
    try:
        data = request.get_json()
        print(data)
        required = ['name', 'manufacturer', 'batchNumber', 'activeIngredient', 'quantity', 'manufacturingDate', 'expiryDate', 'qualityCheckStatus']
        if not all(k in data for k in required):
            return jsonify({'message': f'Missing fields. Required: {required}'}), 400
        fn = contract.functions.addDrug(
            data['name'],
            data['manufacturer'],
            data['batchNumber'],
            data['activeIngredient'],
            int(data['quantity']),
            int(data['manufacturingDate']),
            int(data['expiryDate']),
            data['qualityCheckStatus']
        )
        tx_hash, receipt = send_tx(fn)
        print(tx_hash, receipt)
        return jsonify({'tx_hash': tx_hash, 'receipt': receipt}), 200
    except Exception as e:
        print(f"[web3] add_drug error: {e}")
        return jsonify({'message': 'web3 error'+str(e), 'error': str(e)}), 500

@app.route('/api/chain/transfer_to_distributor', methods=['POST'])
def api_transfer_to_distributor():
    """Manufacturer: Transfer drug to distributor"""
    try:
        data = request.get_json()
        required = ['drugId', 'distributorName', 'shipmentId', 'carrierName', 'destination']
        if not all(k in data for k in required):
            return jsonify({'message': f'Missing fields. Required: {required}'}), 400
        fn = contract.functions.transferToDistributor(
            int(data['drugId']),
            data['distributorName'],
            data['shipmentId'],
            data['carrierName'],
            data['destination']
        )
        tx_hash, receipt = send_tx(fn)
        return jsonify({'tx_hash': tx_hash, 'receipt': receipt}), 200
    except Exception as e:
        print(f"[web3] transfer_to_distributor error: {e}")
        return jsonify({'message': 'web3 error', 'error': str(e)}), 500

@app.route('/api/chain/transfer_to_pharmacy', methods=['POST'])
def api_transfer_to_pharmacy():
    """Distributor: Transfer drug to pharmacy"""
    try:
        data = request.get_json()
        required = ['drugId', 'pharmacyName']
        if not all(k in data for k in required):
            return jsonify({'message': f'Missing fields. Required: {required}'}), 400
        fn = contract.functions.transferToPharmacy(
            int(data['drugId']),
            data['pharmacyName']
        )
        tx_hash, receipt = send_tx(fn)
        return jsonify({'tx_hash': tx_hash, 'receipt': receipt}), 200
    except Exception as e:
        print(f"[web3] transfer_to_pharmacy error: {e}")
        return jsonify({'message': 'web3 error', 'error': str(e)}), 500

@app.route('/api/chain/mark_as_sold', methods=['POST'])
def api_mark_as_sold():
    """Pharmacy: Mark drug as sold to consumer"""
    try:
        data = request.get_json()
        required = ['drugId', 'prescriptionId', 'patientId', 'doctorName']
        if not all(k in data for k in required):
            return jsonify({'message': f'Missing fields. Required: {required}'}), 400
        fn = contract.functions.markAsSold(
            int(data['drugId']),
            data['prescriptionId'],
            data['patientId'],
            data['doctorName']
        )
        tx_hash, receipt = send_tx(fn)
        return jsonify({'tx_hash': tx_hash, 'receipt': receipt}), 200
    except Exception as e:
        print(f"[web3] mark_as_sold error: {e}")
        return jsonify({'message': 'web3 error', 'error': str(e)}), 500

@app.route('/api/chain/verify_drug', methods=['GET'])
def api_verify_drug():
    """Consumer: Verify drug authenticity"""
    try:
        drug_id = request.args.get('drugId', type=int)
        if drug_id is None:
            return jsonify({'message': 'Missing drugId parameter'}), 400
        drug = contract.functions.verifyDrug(drug_id).call()
        return jsonify({
            'id': drug[0],
            'name': drug[1],
            'manufacturer': drug[2],
            'batchNumber': drug[3],
            'activeIngredient': drug[4],
            'quantity': drug[5],
            'manufacturingDate': drug[6],
            'expiryDate': drug[7],
            'qualityCheckStatus': drug[8],
            'distributor': drug[9],
            'shipmentId': drug[10],
            'carrierName': drug[11],
            'destination': drug[12],
            'pharmacy': drug[13],
            'prescriptionId': drug[14],
            'patientId': drug[15],
            'doctorName': drug[16],
            'status': drug[17],
            'timestamp': drug[18]
        }), 200
    except Exception as e:
        print(f"[web3] verify_drug error: {e}")
        return jsonify({'message': 'web3 error', 'error': str(e)}), 500

@app.route('/api/chain/drug_count', methods=['GET'])
def api_drug_count():
    """Get total number of drugs"""
    try:
        count = contract.functions.drugCount().call()
        return jsonify({'count': count}), 200
    except Exception as e:
        print(f"[web3] drug_count error: {e}")
        return jsonify({'message': 'web3 error', 'error': str(e)}), 500

@app.route('/api/chain/find_by_batch', methods=['GET'])
def api_find_by_batch():
    """Find a drug by batchNumber by scanning IDs (dev/demo only)."""
    try:
        batch = request.args.get('batch')
        if not batch:
            return jsonify({'message': 'Missing batch parameter'}), 400
        total = contract.functions.drugCount().call()
        for i in range(1, total + 1):
            d = contract.functions.verifyDrug(i).call()
            if str(d[3]).lower() == batch.lower():  # index 3 is batchNumber in ABI order
                return jsonify({
                    'id': d[0], 'name': d[1], 'manufacturer': d[2], 'batchNumber': d[3],
                    'activeIngredient': d[4], 'quantity': d[5], 'manufacturingDate': d[6], 'expiryDate': d[7],
                    'qualityCheckStatus': d[8], 'distributor': d[9], 'shipmentId': d[10], 'carrierName': d[11],
                    'destination': d[12], 'pharmacy': d[13], 'prescriptionId': d[14], 'patientId': d[15],
                    'doctorName': d[16], 'status': d[17], 'timestamp': d[18]
                }), 200
        return jsonify({'message': 'Not found'}), 404
    except Exception as e:
        print(f"[web3] find_by_batch error: {e}")
        return jsonify({'message': 'web3 error', 'error': str(e)}), 500

if __name__ == '__main__':
    init_db()
    init_web3()
    app.run(debug=True, port=5000)
