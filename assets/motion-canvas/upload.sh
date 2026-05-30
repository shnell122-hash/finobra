#!/bin/bash
# Upload files to server via exec API in chunked base64

API="https://ia.vilarkptl.com/api/exec"
TOKEN="cb5871c0aa6ccd67997237c5238017753c0b35bdd7167b56e226aff25bcbf67a"
CHUNK=30000  # ~30KB per chunk of base64 (safe JSON limit)

exec_cmd() {
  local cmd="$1"
  # Escape for JSON
  local escaped=$(printf '%s' "$cmd" | python3 -c "import sys,json; print(json.dumps(sys.stdin.read()))")
  curl -sk -X POST "$API" \
    -H "Content-Type: application/json" \
    -H "x-exec-token: $TOKEN" \
    -d "{\"cmd\": $escaped}"
}

upload_file() {
  local src="$1"
  local dst="$2"
  local tmpfile="/tmp/upload_$(basename $dst | tr '.' '_')_$$"

  echo "==> Uploading $src -> $dst"
  local total=$(wc -c < "$src")
  echo "    Size: ${total}B"

  # Encode to base64
  local b64=$(base64 -w 0 "$src")
  local b64len=${#b64}
  echo "    Base64 length: ${b64len}"

  # Clear any previous tmp file
  exec_cmd "rm -f $tmpfile" > /dev/null

  # Upload in chunks
  local offset=0
  local chunk_num=0
  while [ $offset -lt $b64len ]; do
    local chunk="${b64:$offset:$CHUNK}"
    local cmd="printf '%s' '$chunk' >> $tmpfile"
    result=$(exec_cmd "$cmd")
    chunk_num=$((chunk_num + 1))
    offset=$((offset + CHUNK))
    if [ $((chunk_num % 5)) -eq 0 ]; then
      echo "    Chunk $chunk_num done (offset $offset/$b64len)"
    fi
  done
  echo "    Done: $chunk_num chunks"

  # Decode to destination
  result=$(exec_cmd "base64 -d $tmpfile > $dst")
  echo "    Decode result: $result"

  # Verify
  result=$(exec_cmd "wc -c < $dst")
  echo "    Verify size: $result"

  # Cleanup
  exec_cmd "rm -f $tmpfile" > /dev/null
}

DEPLOY="/home/user/FinObra/assets/motion-canvas/deploy"
REMOTE="/var/www/html/kptl.mx/finobra/motion-canvas"

# Ensure src dir exists
exec_cmd "test -d $REMOTE/src || mkdir $REMOTE/src"

# Upload all files
upload_file "$DEPLOY/index.html" "$REMOTE/index.html"
upload_file "$DEPLOY/style.css" "$REMOTE/style.css"
upload_file "$DEPLOY/src/project-DYs5809V.js" "$REMOTE/src/project-DYs5809V.js"

echo ""
echo "==> Listing remote directory:"
exec_cmd "ls -lh $REMOTE/"
exec_cmd "ls -lh $REMOTE/src/"

echo ""
echo "==> main.js upload starting (1.6MB, will take a while)..."
upload_file "$DEPLOY/main.js" "$REMOTE/main.js"

echo ""
echo "==> Final listing:"
exec_cmd "ls -lh $REMOTE/"
