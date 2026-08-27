#!/usr/bin/env python3
"""Verify translations in Supabase"""
import os
import json
import urllib.request

# Get env values
env_path = '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.env.local'
with open(env_path, 'r') as f:
    content = f.read()

service_role_key = None
for line in content.split('\n'):
    if line.startswith('SUPABASE_SERVICE_ROLE_KEY='):
        service_role_key = line.split('=', 1)[1]
        break

supabase_url = None
for line in content.split('\n'):
    if line.startswith('NEXT_PUBLIC_SUPABASE_URL='):
        supabase_url = line.split('=', 1)[1]
        break

tool_ids = [
    "42e76cd0-b1a3-4feb-8cff-1c078f9b5701",
    "4300ee65-ac33-4882-bbea-a7f6f78e5473",
    "433f19f8-c958-41fe-831d-a3479ace6980",
    "435d39ef-9af2-43cc-8986-eee4d30d8183",
    "43b259c4-50fa-41df-86bf-bcc16b8fcab8"
]

url_with_in = f"{supabase_url}/rest/v1/tools?select=id,name,description_es,features_es&id=in.(" + ",".join([f'"{tid}"' for tid in tool_ids]) + ")"

req = urllib.request.Request(url_with_in)
req.add_header('apikey', service_role_key)
req.add_header('Authorization', f'Bearer {service_role_key}')

with urllib.request.urlopen(req) as response:
    tools = json.loads(response.read().decode())

print(f"Verified {len(tools)} tools with Spanish translations:")
for t in tools:
    print(f"\n{t['name']}:")
    print(f"  description_es: {t.get('description_es', 'N/A')[:100]}...")
    print(f"  features_es count: {len(t.get('features_es', []))}")