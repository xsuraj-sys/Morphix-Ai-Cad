import os
import re
import urllib.parse
import traceback

src_dir = '/Users/surajray03/.gemini/antigravity/code_tracker/active/no_repo/'
dest_base = '/Users/surajray03/Desktop/ai assisted cad modeling project/'

for file in os.listdir(src_dir):
    src_file = os.path.join(src_dir, file)
    try:
        with open(src_file, 'rb') as f:
            content = f.read()
    except:
        continue
    
    matches = re.findall(b'file://([^\x00-\x1F\x7F]+)', content)
    found_uri = None
    for m in matches:
        uri_str = m.decode('utf-8', errors='ignore')
        decoded = urllib.parse.unquote(uri_str)
        if "ai assisted cad modeling project/backend" in decoded:
            found_uri = decoded
            break
            
    if found_uri:
        print("Found:", found_uri)
        # Extract the longest readable block
        parts = re.split(br'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]+', content)
        longest = max(parts, key=len)
        try:
            text = longest.decode('utf-8', errors='ignore')
            # remove trailing protobuf garbage if any
            # we just strip trailing non-whitespace
            text = text.strip() + '\n'
            
            # create parent dirs
            os.makedirs(os.path.dirname(found_uri), exist_ok=True)
            with open(found_uri, 'w', encoding='utf-8') as out:
                out.write(text)
            print("Recovered:", found_uri)
        except Exception as e:
            print("Could not recover:", found_uri, e)
