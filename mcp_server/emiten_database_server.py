from mcp.server.fastmcp import FastMCP
from typing import Any, Dict, List, Optional
import os
import sys
from dotenv import load_dotenv
from supabase import create_client
import json

# Load environment variables
load_dotenv()

mcp = FastMCP("Emiten Database")

# Global reference untuk Supabase client
_supabase_client = None

def _initialize_supabase():
    """Initialize Supabase client"""
    global _supabase_client
    if _supabase_client is not None:
        return
    
    try:
        supabase_url = os.getenv("SUPABASE_URL")
        supabase_key = os.getenv("SUPABASE_ANON_KEY")
        
        if not supabase_url or not supabase_key:
            raise ValueError("Supabase credentials not found in environment variables")
        
        _supabase_client = create_client(supabase_url, supabase_key)
        print("[MCP] Supabase client initialized successfully", file=sys.stderr)
        
    except Exception as e:
        print(f"[MCP ERROR] Failed to initialize Supabase: {e}", file=sys.stderr)
        import traceback
        traceback.print_exc(file=sys.stderr)
        raise

# Initialize Supabase when module is imported
try:
    _initialize_supabase()
except Exception as e:
    print(f"[MCP ERROR] Module-level initialization FAILED: {e}", file=sys.stderr)
    import traceback
    traceback.print_exc(file=sys.stderr)


@mcp.tool()
def search_emiten(kode_or_nama: str, limit: int = 10) -> Dict[str, Any]:
    """Search emiten by kode (code) or nama (name).
    
    Args:
        kode_or_nama: The emiten code (e.g., 'YULE') or company name to search
        limit: Maximum number of results to return (default: 10)
    
    Returns:
        Dictionary with search results or error message
    """
    try:
        if _supabase_client is None:
            return {"success": False, "error": "Database not initialized"}
        
        search_term = kode_or_nama.lower()
        
        # Try searching by kode_emiten first
        response = _supabase_client.table("emiten_detail").select(
            "kode_emiten, raw_data"
        ).ilike("kode_emiten", f"%{search_term}%").limit(limit).execute()
        
        results = response.data
        
        # If no results, try searching in nama_emiten (in raw_data)
        if not results:
            all_data = _supabase_client.table("emiten_detail").select(
                "kode_emiten, raw_data"
            ).limit(5000).execute()
            
            results = [
                item for item in all_data.data
                if item.get("raw_data", {}).get("Profiles", [{}])[0].get("NamaEmiten", "").lower().find(search_term) != -1
            ][:limit]
        
        # Format results
        formatted_results = []
        for item in results:
            profile = item.get("raw_data", {}).get("Profiles", [{}])[0]
            formatted_results.append({
                "kode_emiten": item.get("kode_emiten"),
                "nama_emiten": profile.get("NamaEmiten"),
                "sektor": profile.get("Sektor"),
                "industri": profile.get("Industri"),
                "papan_pencatatan": profile.get("PapanPencatatan")
            })
        
        return {
            "success": True,
            "count": len(formatted_results),
            "results": formatted_results
        }
        
    except Exception as e:
        print(f"[MCP ERROR] search_emiten failed: {e}", file=sys.stderr)
        return {"success": False, "error": str(e)}


@mcp.tool()
def get_emiten_detail(kode_emiten: str) -> Dict[str, Any]:
    """Get complete detail of an emiten by its code.
    
    Args:
        kode_emiten: The emiten code (e.g., 'YULE')
    
    Returns:
        Dictionary with complete emiten information including directors, commissioners, shareholders
    """
    try:
        if _supabase_client is None:
            return {"success": False, "error": "Database not initialized"}
        
        response = _supabase_client.table("emiten_detail").select(
            "*"
        ).eq("kode_emiten", kode_emiten.upper()).single().execute()
        
        data = response.data
        raw_data = data.get("raw_data", {})
        
        # Extract information
        profile = raw_data.get("Profiles", [{}])[0]
        direkturs = raw_data.get("Direktur", [])
        komisaris = raw_data.get("Komisaris", [])
        saham = raw_data.get("PemegangSaham", [])
        
        return {
            "success": True,
            "kode_emiten": data.get("kode_emiten"),
            "profile": {
                "nama": profile.get("NamaEmiten"),
                "sektor": profile.get("Sektor"),
                "sub_sektor": profile.get("SubSektor"),
                "industri": profile.get("Industri"),
                "sub_industri": profile.get("SubIndustri"),
                "papan_pencatatan": profile.get("PapanPencatatan"),
                "telepon": profile.get("Telepon"),
                "email": profile.get("Email"),
                "website": profile.get("Website"),
                "alamat": profile.get("Alamat")
            },
            "direktur": direkturs,
            "komisaris": komisaris,
            "pemegang_saham": saham[:10]  # Top 10 shareholders
        }
        
    except Exception as e:
        print(f"[MCP ERROR] get_emiten_detail failed: {e}", file=sys.stderr)
        return {"success": False, "error": str(e)}


@mcp.tool()
def list_emiten_by_sector(sector: str, limit: int = 20) -> Dict[str, Any]:
    """List all emiten in a specific sector.
    
    Args:
        sector: The sector name (e.g., 'Perdagangan, Jasa & Investasi')
        limit: Maximum number of results (default: 20)
    
    Returns:
        List of emiten in the specified sector
    """
    try:
        if _supabase_client is None:
            return {"success": False, "error": "Database not initialized"}
        
        # Fetch all data and filter by sector (since sector is in raw_data)
        all_data = _supabase_client.table("emiten_detail").select(
            "kode_emiten, raw_data"
        ).limit(5000).execute()
        
        results = []
        for item in all_data.data:
            profile = item.get("raw_data", {}).get("Profiles", [{}])[0]
            if profile.get("Sektor", "").lower() == sector.lower():
                results.append({
                    "kode_emiten": item.get("kode_emiten"),
                    "nama_emiten": profile.get("NamaEmiten"),
                    "industri": profile.get("Industri"),
                    "papan_pencatatan": profile.get("PapanPencatatan")
                })
        
        results = results[:limit]
        
        return {
            "success": True,
            "sector": sector,
            "count": len(results),
            "results": results
        }
        
    except Exception as e:
        print(f"[MCP ERROR] list_emiten_by_sector failed: {e}", file=sys.stderr)
        return {"success": False, "error": str(e)}


@mcp.tool()
def get_emiten_directors(kode_emiten: str) -> Dict[str, Any]:
    """Get all directors of a specific emiten.
    
    Args:
        kode_emiten: The emiten code (e.g., 'YULE')
    
    Returns:
        List of directors with their positions
    """
    try:
        if _supabase_client is None:
            return {"success": False, "error": "Database not initialized"}
        
        response = _supabase_client.table("emiten_detail").select(
            "kode_emiten, raw_data"
        ).eq("kode_emiten", kode_emiten.upper()).single().execute()
        
        data = response.data
        direkturs = data.get("raw_data", {}).get("Direktur", [])
        
        return {
            "success": True,
            "kode_emiten": kode_emiten.upper(),
            "direktur_count": len(direkturs),
            "direktur": direkturs
        }
        
    except Exception as e:
        print(f"[MCP ERROR] get_emiten_directors failed: {e}", file=sys.stderr)
        return {"success": False, "error": str(e)}


@mcp.tool()
def get_major_shareholders(kode_emiten: str, top_n: int = 10) -> Dict[str, Any]:
    """Get major shareholders of a specific emiten.
    
    Args:
        kode_emiten: The emiten code (e.g., 'YULE')
        top_n: Number of top shareholders to return (default: 10)
    
    Returns:
        List of major shareholders with their shareholding percentage
    """
    try:
        if _supabase_client is None:
            return {"success": False, "error": "Database not initialized"}
        
        response = _supabase_client.table("emiten_detail").select(
            "kode_emiten, raw_data"
        ).eq("kode_emiten", kode_emiten.upper()).single().execute()
        
        data = response.data
        saham = data.get("raw_data", {}).get("PemegangSaham", [])
        
        # Sort by percentage and get top N
        saham_sorted = sorted(saham, key=lambda x: x.get("Persentase", 0), reverse=True)[:top_n]
        
        return {
            "success": True,
            "kode_emiten": kode_emiten.upper(),
            "total_shareholders": len(saham),
            "top_shareholders": saham_sorted
        }
        
    except Exception as e:
        print(f"[MCP ERROR] get_major_shareholders failed: {e}", file=sys.stderr)
        return {"success": False, "error": str(e)}


@mcp.tool()
def search_by_industry(industry: str, limit: int = 20) -> Dict[str, Any]:
    """Search emiten by industry.
    
    Args:
        industry: The industry name (e.g., 'Perdagangan Eceran')
        limit: Maximum number of results (default: 20)
    
    Returns:
        List of emiten in the specified industry
    """
    try:
        if _supabase_client is None:
            return {"success": False, "error": "Database not initialized"}
        
        # Fetch all data and filter by industry
        all_data = _supabase_client.table("emiten_detail").select(
            "kode_emiten, raw_data"
        ).limit(5000).execute()
        
        results = []
        for item in all_data.data:
            profile = item.get("raw_data", {}).get("Profiles", [{}])[0]
            if profile.get("Industri", "").lower().find(industry.lower()) != -1:
                results.append({
                    "kode_emiten": item.get("kode_emiten"),
                    "nama_emiten": profile.get("NamaEmiten"),
                    "sektor": profile.get("Sektor"),
                    "papan_pencatatan": profile.get("PapanPencatatan")
                })
        
        results = results[:limit]
        
        return {
            "success": True,
            "industry": industry,
            "count": len(results),
            "results": results
        }
        
    except Exception as e:
        print(f"[MCP ERROR] search_by_industry failed: {e}", file=sys.stderr)
        return {"success": False, "error": str(e)}


if __name__ == "__main__":
    mcp.run(transport="stdio")
