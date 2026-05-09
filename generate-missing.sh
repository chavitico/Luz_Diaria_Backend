#!/bin/bash
BACKEND="https://preview-syoxhyzlrims.dev.vibecode.run"
LOG="/home/user/workspace/generate-missing.log"
> "$LOG"

# Generate date list 2026-06-09 to 2026-09-18
DATES=$(python3 -c "
from datetime import date, timedelta
start = date(2026, 6, 9)
end   = date(2026, 9, 18)
cur   = start
while cur <= end:
    print(str(cur))
    cur += timedelta(days=1)
")

total=0
ok=0
failed=()

for d in $DATES; do
  total=$((total + 1))

  resp=$(curl -s -X POST "$BACKEND/api/devotional/generate/$d" \
    -H "Content-Type: application/json" --max-time 120 2>&1)

  if echo "$resp" | grep -q '"success":true'; then
    ok=$((ok + 1))
    echo "[OK]  $d" | tee -a "$LOG"
  else
    err=$(echo "$resp" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('error','?'))" 2>/dev/null || echo "$resp")
    failed+=("$d")
    echo "[FAIL] $d — $err" | tee -a "$LOG"
  fi

  # Progress report every 10
  if [ $((total % 10)) -eq 0 ]; then
    echo "--- PROGRESO: $total/102 procesados | OK=$ok | FALLOS=${#failed[@]} ---" | tee -a "$LOG"
  fi
done

echo "" | tee -a "$LOG"
echo "=== FINALIZADO ===" | tee -a "$LOG"
echo "Total: $total | OK: $ok | Fallos: ${#failed[@]}" | tee -a "$LOG"
if [ ${#failed[@]} -gt 0 ]; then
  echo "Fechas fallidas: ${failed[*]}" | tee -a "$LOG"
fi
