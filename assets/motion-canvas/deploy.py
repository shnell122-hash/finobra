#!/usr/bin/env python3
"""Deploy Motion Canvas to server via exec API."""
import base64
import json
import subprocess
import sys
import os

API = "https://ia.vilarkptl.com/api/exec"
TOKEN = "cb5871c0aa6ccd67997237c5238017753c0b35bdd7167b56e226aff25bcbf67a"
REMOTE = "/var/www/html/kptl.mx/finobra/motion-canvas"
LINES_PER_CHUNK = 200  # 200 * 76 chars = ~15KB base64 per request


def exec_cmd(cmd: str) -> dict:
    payload = json.dumps({"cmd": cmd})
    result = subprocess.run(
        ["curl", "-sk", "-X", "POST", API,
         "-H", "Content-Type: application/json",
         "-H", f"x-exec-token: {TOKEN}",
         "-d", payload],
        capture_output=True, text=True
    )
    try:
        return json.loads(result.stdout)
    except Exception:
        return {"raw": result.stdout, "err": result.stderr}


def upload_file(local_path: str, remote_path: str):
    print(f"\n==> Uploading {os.path.basename(local_path)} ({os.path.getsize(local_path):,}B)")

    with open(local_path, "rb") as f:
        data = f.read()

    b64 = base64.b64encode(data).decode()
    # Split into 76-char lines (standard PEM format)
    lines = [b64[i:i+76] for i in range(0, len(b64), 76)]
    print(f"    {len(lines)} base64 lines")

    tmp = f"/tmp/up_{os.path.basename(local_path).replace('.', '_').replace('-', '_')}"

    # Clear any existing tmp file
    exec_cmd(f"echo > {tmp}")

    # Upload in chunks of LINES_PER_CHUNK lines
    for chunk_start in range(0, len(lines), LINES_PER_CHUNK):
        chunk_lines = lines[chunk_start:chunk_start + LINES_PER_CHUNK]
        # Join lines with \n — in JSON this will be literal newlines
        content = "\n".join(chunk_lines)
        # Use echo with single-quote escaped content
        # We need to escape single quotes in content (there shouldn't be any in base64)
        cmd = f"echo '{content}' >> {tmp}"
        result = exec_cmd(cmd)
        if "error" in result:
            print(f"    ERROR at chunk {chunk_start//LINES_PER_CHUNK}: {result}")
            return False

        done = min(chunk_start + LINES_PER_CHUNK, len(lines))
        if done % 1000 < LINES_PER_CHUNK or done == len(lines):
            print(f"    Lines {done}/{len(lines)}")

    # Decode to destination
    print(f"    Decoding to {remote_path}...")
    result = exec_cmd(f"echo x > /dev/null && openssl enc -d -base64 -in {tmp} -out {remote_path}")
    if "error" in result:
        print(f"    ERROR decoding: {result}")
        return False

    # Verify
    result = exec_cmd(f"ls -la {remote_path}")
    if "ok" in result:
        print(f"    OK: {result['output'].strip()}")
    else:
        print(f"    Verify: {result}")

    # Cleanup
    exec_cmd(f"echo > {tmp}")
    return True


def main():
    deploy_dir = os.path.join(os.path.dirname(__file__), "deploy")

    files = [
        ("index.html", "index.html"),
        ("style.css", "style.css"),
        ("src/project-DYs5809V.js", "src/project-DYs5809V.js"),
        ("main.js", "main.js"),
    ]

    print("==> Checking remote directory...")
    r = exec_cmd(f"ls -lh {REMOTE}/")
    print(r.get("output", r))

    for local_rel, remote_rel in files:
        local_path = os.path.join(deploy_dir, local_rel)
        remote_path = f"{REMOTE}/{remote_rel}"
        if not os.path.exists(local_path):
            print(f"SKIP: {local_path} not found")
            continue
        ok = upload_file(local_path, remote_path)
        if not ok:
            print(f"FAILED: {local_rel}")
            sys.exit(1)

    print("\n==> Final listing:")
    r = exec_cmd(f"ls -lh {REMOTE}/")
    print(r.get("output", r))
    r = exec_cmd(f"ls -lh {REMOTE}/src/")
    print(r.get("output", r))

    print("\n==> Done! URL: http://kptl.mx/finobra/motion-canvas/")


if __name__ == "__main__":
    main()
