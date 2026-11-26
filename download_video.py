import urllib.request
import re
import os
import sys

file_id = "1bHq4biy9CZJ6vBRmWgfjq6ltDJvRz_bM"
url = f"https://drive.google.com/uc?export=download&id={file_id}"

os.makedirs("public", exist_ok=True)
dest = os.path.join("public", "hero.mp4")

print(f"Connecting to Google Drive for file {file_id}...")
session_cookie = {}

# Use cookie jar or opener to handle redirects and confirm cookies
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor())
urllib.request.install_opener(opener)

req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})

try:
    with opener.open(req) as resp:
        content = resp.read()
        
        # Check if Google Drive returned a virus scan warning page
        if b"confirm=" in content or b"download_warning" in content or b"Google Drive - Virus scan warning" in content:
            html = content.decode("utf-8", errors="ignore")
            # Look for confirmation code or token
            match = re.search(r'confirm=([0-9A-Za-z_-]+)', html)
            confirm_code = match.group(1) if match else "t"
            
            # Also check for uuid if modern gdrive warning
            uuid_match = re.search(r'name="uuid" value="([^"]+)"', html)
            
            download_url = f"https://drive.google.com/uc?export=download&confirm={confirm_code}&id={file_id}"
            print("Confirmation token found. Downloading video stream...")
            req2 = urllib.request.Request(download_url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
            with opener.open(req2) as resp2:
                with open(dest, "wb") as f:
                    chunk = resp2.read(1024 * 1024)
                    while chunk:
                        f.write(chunk)
                        chunk = resp2.read(1024 * 1024)
        else:
            with open(dest, "wb") as f:
                f.write(content)

    if os.path.exists(dest):
        size_mb = os.path.getsize(dest) / (1024 * 1024)
        print(f"SUCCESS: Video downloaded to {dest} ({size_mb:.2f} MB)")
    else:
        print("Error: File was not created.")
except Exception as e:
    print(f"Download failed with exception: {e}")
    sys.exit(1)
