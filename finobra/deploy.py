#!/usr/bin/env python3
"""Deploy finobra Vite build to /var/www/catalogos/finobra/"""
import base64
import json
import subprocess
import sys
import os

API = "https://ia.vilarkptl.com/exec-lite"
TOKEN = "cb5871c0aa6ccd67997237c5238017753c0b35bdd7167b56e226aff25bcbf67a"
REMOTE = "/var/www/catalogos/finobra"
DIST = os.path.join(os.path.dirname(__file__), "dist")
LINES_PER_CHUNK = 200


def exec_cmd(cmd: str) -> dict:
    payload = json.dumps({"cmd": cmd, "cwd": "/tmp"})
    result = subprocess.run(
        ["curl", "-s", "-X", "POST", API,
         "-H", "Content-Type: application/json",
         "-H", f"x-exec-token: {TOKEN}",
         "-d", payload],
        capture_output=True, text=True
    )
    try:
        d = json.loads(result.stdout)
        # exec-lite returns {output, exit_code}; api/exec returns {ok, output}
        if "exit_code" in d and d.get("exit_code", 0) != 0:
            return {"error": d.get("output", "non-zero exit")}
        return d
    except Exception:
        return {"raw": result.stdout, "err": result.stderr}


def upload_file(local_path: str, remote_path: str) -> bool:
    size = os.path.getsize(local_path)
    print(f"  {os.path.basename(local_path)} ({size:,}B)", end="", flush=True)

    with open(local_path, "rb") as f:
        data = f.read()

    b64 = base64.b64encode(data).decode()
    lines = [b64[i:i+76] for i in range(0, len(b64), 76)]

    tmp = f"/tmp/up_{os.path.basename(local_path).replace('.', '_').replace('-', '_')}"
    exec_cmd(f"echo > {tmp}")

    for chunk_start in range(0, len(lines), LINES_PER_CHUNK):
        chunk_lines = lines[chunk_start:chunk_start + LINES_PER_CHUNK]
        content = "\n".join(chunk_lines)
        result = exec_cmd(f"echo '{content}' >> {tmp}")
        if "error" in result:
            print(f" ERROR: {result}")
            return False

    result = exec_cmd(f"openssl enc -d -base64 -in {tmp} -out {remote_path}")
    if "error" in result:
        print(f" DECODE ERROR: {result}")
        return False

    exec_cmd(f"echo > {tmp}")
    print(" ✓")
    return True


def ensure_dir(path: str):
    exec_cmd(f"mkdir -p {path}")


def main():
    print(f"==> Deploying dist/ to {REMOTE}/\n")

    ensure_dir(f"{REMOTE}/assets")

    # Upload HTML files
    print("HTML files:")
    for html in ["estudio.html", "presentacion.html", "roadmap.html", "landing.html", "preview.html", "estrategia-ethos.html", "propuesta.html"]:
        local = os.path.join(DIST, html)
        if os.path.exists(local):
            upload_file(local, f"{REMOTE}/{html}")

    # Upload assets
    print("\nAssets:")
    assets_dir = os.path.join(DIST, "assets")
    for fname in sorted(os.listdir(assets_dir)):
        local = os.path.join(assets_dir, fname)
        upload_file(local, f"{REMOTE}/assets/{fname}")

    print("\n==> Final listing:")
    r = exec_cmd(f"ls -lh {REMOTE}/")
    print(r.get("output", r))
    r = exec_cmd(f"ls {REMOTE}/assets/ | wc -l")
    print(f"Assets count: {r.get('output', r).strip()}")

    print("\n==> URLs:")
    print("  https://ruby.lease/finobra/landing.html  (landing)")
    print("  https://ruby.lease/finobra/estudio")
    print("  https://ruby.lease/finobra/presentacion")
    print("  https://ruby.lease/finobra/roadmap")


if __name__ == "__main__":
    main()
