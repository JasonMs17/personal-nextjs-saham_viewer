import asyncio
import json
import os
import csv
import sys
from datetime import datetime
from playwright.async_api import async_playwright
from connection import upsert_emiten_detail

try:
    import cloudscraper
    HAS_CLOUDSCRAPER = True
except ImportError:
    HAS_CLOUDSCRAPER = False

async def fetch_detail(page, kode_emiten):
    """
    Fetch detail for a single emiten using Playwright
    Returns tuple of (kode_emiten, status, data)
    """
    url = f"https://www.idx.co.id/primary/ListedCompany/GetCompanyProfilesDetail?KodeEmiten={kode_emiten}&language=id-id"
    
    try:
        response = await page.goto(url, wait_until="domcontentloaded", timeout=30000)
        status = response.status if response else 500
        
        print(f"  {kode_emiten}: Status {status}")
        
        if status == 200:
            # Wait for content to load
            await page.wait_for_timeout(1000)
            
            # Get text content
            text_content = await page.evaluate("() => document.documentElement.innerText")
            
            try:
                data = json.loads(text_content)
                return kode_emiten, status, data
            except:
                return kode_emiten, status, None
        else:
            return kode_emiten, status, None
            
    except asyncio.TimeoutError:
        print(f"  {kode_emiten}: Timeout")
        return kode_emiten, 504, None
    except Exception as e:
        print(f"  {kode_emiten}: Error - {str(e)}")
        return kode_emiten, 500, None

def fetch_detail_cloudscraper(scraper, kode_emiten):
    """
    Fetch detail for a single emiten using Cloudscraper
    Returns tuple of (kode_emiten, status, data)
    """
    url = f"https://www.idx.co.id/primary/ListedCompany/GetCompanyProfilesDetail?KodeEmiten={kode_emiten}&language=id-id"
    
    try:
        response = scraper.get(url, timeout=30)
        status = response.status_code
        
        print(f"  {kode_emiten}: Status {status}")
        
        if status == 200:
            try:
                data = response.json()
                return kode_emiten, status, data
            except:
                return kode_emiten, status, None
        else:
            return kode_emiten, status, None
            
    except Exception as e:
        print(f"  {kode_emiten}: Error - {str(e)}")
        return kode_emiten, 500, None

async def fetch_batch(browser, kode_list):
    """
    Fetch details for a batch of emiten codes concurrently
    """
    context = await browser.new_context(
        user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    )
    
    pages = [await context.new_page() for _ in kode_list]
    
    # Set headers
    for page in pages:
        await page.set_extra_http_headers({
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "en-US,en;q=0.9",
            "Referer": "https://www.idx.co.id/",
        })
    
    try:
        # Fetch all concurrently
        tasks = [fetch_detail(page, kode) for page, kode in zip(pages, kode_list)]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        return results
    finally:
        # Close all pages
        for page in pages:
            await page.close()
        await context.close()

async def fetch_all_details(start_from=None):
    """
    Main function to fetch all emiten details using Playwright
    Args:
        start_from: Optional kode_emiten to start from (e.g., "BRAM")
                   If not provided, starts from the beginning
    """
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Load kode emiten list
    kode_emiten_file = os.path.join(script_dir, "kode_emiten.json")
    if not os.path.exists(kode_emiten_file):
        print(f"✗ File {kode_emiten_file} not found!")
        return
    
    with open(kode_emiten_file, "r", encoding="utf-8") as f:
        kode_list = json.load(f)
    
    # Find starting index
    start_index = 0
    if start_from:
        try:
            start_index = kode_list.index(start_from)
            print(f"✓ Starting from {start_from} (index {start_index})")
        except ValueError:
            print(f"✗ Kode emiten '{start_from}' not found in list!")
            print(f"   Available codes: {kode_list[:10]}... (showing first 10)")
            return
    
    # Slice the list to start from the specified index
    kode_list = kode_list[start_index:]
    
    print(f"✓ Loaded {len(kode_list)} emiten codes to fetch")
    
    # Log folder (rawDetail not needed anymore since we save to DB)
    
    # Create log file
    log_file = os.path.join(script_dir, "log.csv")
    log_writer = None
    log_fp = None
    
    try:
        log_fp = open(log_file, "w", newline="", encoding="utf-8")
        log_writer = csv.writer(log_fp)
        log_writer.writerow(["KodeEmiten", "Status", "Timestamp"])
        log_fp.flush()
        
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            
            total = len(kode_list)
            batch_size = 20
            
            # Process in batches
            for i in range(0, total, batch_size):
                batch = kode_list[i:i+batch_size]
                batch_num = (i // batch_size) + 1
                total_batches = (total + batch_size - 1) // batch_size
                
                print(f"\n📦 Batch {batch_num}/{total_batches}: {batch}")
                
                # Fetch batch
                results = await fetch_batch(browser, batch)
                
                # Collect data for database insert
                db_data = []
                
                # Process results
                for result in results:
                    if isinstance(result, Exception):
                        print(f"  Exception: {result}")
                        continue
                    
                    kode_emiten, status, data = result
                    
                    # Save to CSV log
                    timestamp = datetime.now().isoformat()
                    log_writer.writerow([kode_emiten, status, timestamp])
                    log_fp.flush()
                    
                    # Collect successful data for database insert
                    if status == 200 and data:
                        db_data.append({
                            "kode_emiten": kode_emiten,
                            "raw_data": data
                        })
                        print(f"  ✓ {kode_emiten} ready for DB insert")
                    else:
                        print(f"  ✗ Failed to fetch {kode_emiten} (Status: {status})")
                
                # Insert batch to database
                if db_data:
                    try:
                        response = upsert_emiten_detail(db_data)
                        # Just check if response exists, don't print it (could be huge)
                        if response:
                            print(f"  ✓ Database insert completed for {len(db_data)} records")
                    except Exception as e:
                        print(f"  ✗ Database insert failed: {str(e)[:200]}")  # Limit error message length
                
                # Wait between batches (except for last batch)
                if i + batch_size < total:
                    print(f"⏳ Waiting 10 seconds before next batch...")
                    await asyncio.sleep(30)
            
            await browser.close()
        
        print(f"\n✓ Done! Log saved to {log_file}")
        print(f"✓ All data synced to Supabase emiten_detail table")
        
    except Exception as e:
        print(f"✗ Error: {str(e)}")
        raise
    finally:
        if log_fp:
            log_fp.close()

def fetch_all_details_cloudscraper(start_from=None):
    """
    Main function to fetch all emiten details using Cloudscraper
    Args:
        start_from: Optional kode_emiten to start from
    """
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Load kode emiten list
    kode_emiten_file = os.path.join(script_dir, "kode_emiten.json")
    if not os.path.exists(kode_emiten_file):
        print(f"✗ File {kode_emiten_file} not found!")
        return
    
    with open(kode_emiten_file, "r", encoding="utf-8") as f:
        kode_list = json.load(f)
    
    # Find starting index
    start_index = 0
    if start_from:
        try:
            start_index = kode_list.index(start_from)
            print(f"✓ Starting from {start_from} (index {start_index})")
        except ValueError:
            print(f"✗ Kode emiten '{start_from}' not found in list!")
            print(f"   Available codes: {kode_list[:10]}... (showing first 10)")
            return
    
    # Slice the list to start from the specified index
    kode_list = kode_list[start_index:]
    
    print(f"✓ Loaded {len(kode_list)} emiten codes to fetch")
    
    # Create log file
    log_file = os.path.join(script_dir, "log.csv")
    log_writer = None
    log_fp = None
    
    try:
        log_fp = open(log_file, "w", newline="", encoding="utf-8")
        log_writer = csv.writer(log_fp)
        log_writer.writerow(["KodeEmiten", "Status", "Timestamp"])
        log_fp.flush()
        
        scraper = cloudscraper.create_scraper()
        
        total = len(kode_list)
        batch_size = 20
        
        # Process in batches
        for i in range(0, total, batch_size):
            batch = kode_list[i:i+batch_size]
            batch_num = (i // batch_size) + 1
            total_batches = (total + batch_size - 1) // batch_size
            
            print(f"\n📦 Batch {batch_num}/{total_batches}: {batch}")
            
            # Collect data for database insert
            db_data = []
            
            # Process batch sequentially (cloudscraper is sync)
            for kode_emiten in batch:
                kode, status, data = fetch_detail_cloudscraper(scraper, kode_emiten)
                
                # Save to CSV log
                timestamp = datetime.now().isoformat()
                log_writer.writerow([kode, status, timestamp])
                log_fp.flush()
                
                # Collect successful data for database insert
                if status == 200 and data:
                    db_data.append({
                        "kode_emiten": kode,
                        "raw_data": data
                    })
                    print(f"  ✓ {kode} ready for DB insert")
                else:
                    print(f"  ✗ Failed to fetch {kode} (Status: {status})")
            
            # Insert batch to database
            if db_data:
                try:
                    response = upsert_emiten_detail(db_data)
                    # Just check if response exists, don't print it (could be huge)
                    if response:
                        print(f"  ✓ Database insert completed for {len(db_data)} records")
                except Exception as e:
                    print(f"  ✗ Database insert failed: {str(e)[:200]}")
            
            # Wait between batches (except for last batch)
            if i + batch_size < total:
                print(f"⏳ Waiting 10 seconds before next batch...")
                import time
                time.sleep(10)
        
        print(f"\n✓ Done! Log saved to {log_file}")
        print(f"✓ All data synced to Supabase emiten_detail table")
        
    except Exception as e:
        print(f"✗ Error: {str(e)}")
        raise
    finally:
        if log_fp:
            log_fp.close()

if __name__ == "__main__":
    start_kode = "BRAM"
    scraper_method = "cloudscraper"  # default
    
    # Parse command-line arguments
    # Usage: python fetch_detail.py [START_CODE] [--scraper METHOD]
    if len(sys.argv) > 1:
        for i, arg in enumerate(sys.argv[1:], 1):
            if arg in ["--scraper", "-s"]:
                if i < len(sys.argv) - 1:
                    scraper_method = sys.argv[i + 1].lower()
            elif not arg.startswith("-"):
                start_kode = arg.upper()
    
    # Validate scraper method
    if scraper_method not in ["playwright", "cloudscraper"]:
        print(f"✗ Invalid scraper method: {scraper_method}")
        print("   Available: playwright, cloudscraper")
        sys.exit(1)
    
    if scraper_method == "cloudscraper" and not HAS_CLOUDSCRAPER:
        print("✗ cloudscraper is not installed!")
        print("   Install it with: pip install cloudscraper")
        sys.exit(1)
    
    print(f"Using scraper: {scraper_method}")
    if start_kode:
        print(f"Starting from: {start_kode}")
    
    if scraper_method == "playwright":
        asyncio.run(fetch_all_details(start_from=start_kode))
    else:
        # Cloudscraper version (synchronous)
        fetch_all_details_cloudscraper(start_from=start_kode)
