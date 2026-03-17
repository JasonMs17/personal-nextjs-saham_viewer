import os
import json
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY")

async def upsert_kepemilikan(data):
    """
    Upsert data to Supabase report_kepemilikan_lima_persen table
    """
    url = f"{SUPABASE_URL}/rest/v1/report_kepemilikan_lima_persen"
    
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation,resolution=merge-duplicates"
    }
    
    try:
        res = requests.post(url, headers=headers, json=data)
        json_response = res.json()
        print("Response:", json_response)
        return json_response
    except Exception as e:
        print(f"Error: {str(e)}")
        raise

def upsert_emiten_detail(data):
    """
    Upsert data to Supabase emiten_detail table
    data should be a list of dicts with: kode_emiten, raw_data (JSONB)
    """
    url = f"{SUPABASE_URL}/rest/v1/emiten_detail"
    
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation,resolution=merge-duplicates"
    }
    
    try:
        res = requests.post(url, headers=headers, json=data, timeout=30)
        # Don't print response as it could be very large
        return res.status_code == 201 or res.status_code == 200
    except requests.exceptions.Timeout:
        raise Exception("Database request timeout")
    except Exception as e:
        raise Exception(f"Database error: {str(e)[:200]}")

if __name__ == "__main__":
    # Example usage
    sample_data = [
        {
            "kode_emiten": "AADI",
            "raw_data": {"nama_emiten": "PT Adaro Andalan Indonesia Tbk"}
        }
    ]
    
    # Use sync version for testing
    upsert_emiten_detail(sample_data)
