import asyncio
import json
import os
from playwright.async_api import async_playwright

async def fetch_emiten_list():
    """
    Fetch emiten list from IDX API using Playwright and save only KodeEmiten to JSON file
    """
    url = "https://www.idx.co.id/primary/Helper/GetEmiten?emitenType=*"
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        page = await context.new_page()
        
        # Set headers to bypass Cloudflare
        await page.set_extra_http_headers({
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "en-US,en;q=0.9",
            "Referer": "https://www.idx.co.id/",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        })
        
        try:
            response = await page.goto(url, wait_until="domcontentloaded")
            print(f"Debug - Response status: {response.status if response else 'No response'}")
            
            # Wait a bit more for any JavaScript to execute
            await page.wait_for_timeout(2000)
            
            # Debug: Print page content
            page_content = await page.content()
            print(f"Debug - Page content length: {len(page_content)}")
            print(f"Debug - First 500 chars: {page_content[:500]}")
            
            # Try to get JSON directly from response
            try:
                # Try to parse as raw text content
                text_content = await page.evaluate("() => document.documentElement.innerText")
                print(f"Debug - Text content first 200 chars: {text_content[:200]}")
                data = json.loads(text_content)
                print("Debug - Successfully parsed JSON from text content")
            except:
                print("Debug - Text content is not JSON, trying alternative methods...")
                data = None
            
            if data is None:
                raise ValueError("Could not parse JSON data from page")
            
            # Extract only KodeEmiten values with filters:
            # - Must be exactly 4 characters long
            # - Must not start with 'X'
            kode_emiten_list = [
                item["KodeEmiten"] for item in data 
                if len(item["KodeEmiten"]) == 4 and not item["KodeEmiten"].startswith("X")
            ]
            
            # Get the directory of this script
            script_dir = os.path.dirname(os.path.abspath(__file__))
            output_file = os.path.join(script_dir, "kode_emiten.json")
            
            # Save to JSON file
            with open(output_file, "w", encoding="utf-8") as f:
                json.dump(kode_emiten_list, f, indent=2, ensure_ascii=False)
            
            print(f"✓ Successfully fetched {len(kode_emiten_list)} emiten codes")
            print(f"✓ Saved to {output_file}")
            
            return kode_emiten_list
        
        except Exception as e:
            print(f"✗ Error fetching data: {str(e)}")
            raise
        
        finally:
            await browser.close()

if __name__ == "__main__":
    asyncio.run(fetch_emiten_list())
