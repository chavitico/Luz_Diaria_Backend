#!/bin/bash
BACKEND="http://localhost:3000"
LOG="/home/user/workspace/generate-missing-local.log"
> "$LOG"

# Exact missing dates from DB check
DATES=(
2026-06-25
2026-06-30
2026-07-07
2026-07-13
2026-07-14
2026-07-15
2026-07-16
2026-07-17
2026-07-18
2026-07-19
2026-07-20
2026-07-21
2026-07-22
2026-07-23
2026-07-24
2026-07-25
2026-07-26
2026-07-27
2026-07-28
2026-07-29
2026-07-30
2026-07-31
2026-08-01
2026-08-02
2026-08-03
2026-08-04
2026-08-05
2026-08-06
2026-08-07
2026-08-08
2026-08-09
2026-08-10
2026-08-11
2026-08-12
2026-08-13
2026-08-14
2026-08-15
2026-08-16
2026-08-17
2026-08-18
2026-08-19
2026-08-20
2026-08-21
2026-08-22
2026-08-23
2026-08-24
2026-08-25
2026-08-26
2026-08-27
2026-08-28
2026-08-29
2026-08-30
2026-08-31
2026-09-01
2026-09-02
2026-09-03
2026-09-04
2026-09-05
2026-09-06
2026-09-07
2026-09-08
2026-09-09
2026-09-10
2026-09-11
2026-09-12
2026-09-13
2026-09-14
2026-09-15
2026-09-16
2026-09-17
2026-09-18
)

total=${#DATES[@]}
ok=0
failed=()

echo "Generando $total devocionales faltantes..." | tee -a "$LOG"

for d in "${DATES[@]}"; do
  resp=$(curl -s -X POST "$BACKEND/api/devotional/generate/$d" \
    -H "Content-Type: application/json" --max-time 90 2>&1)

  if echo "$resp" | grep -q '"success":true'; then
    ok=$((ok + 1))
    echo "[OK]  $d ($ok/$total)" | tee -a "$LOG"
  else
    err=$(echo "$resp" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('error','?'))" 2>/dev/null || echo "${resp:0:100}")
    failed+=("$d")
    echo "[FAIL] $d — $err" | tee -a "$LOG"
  fi
done

echo "" | tee -a "$LOG"
echo "=== FINALIZADO ===" | tee -a "$LOG"
echo "Total: $total | OK: $ok | Fallos: ${#failed[@]}" | tee -a "$LOG"
if [ ${#failed[@]} -gt 0 ]; then
  echo "Fechas fallidas: ${failed[*]}" | tee -a "$LOG"
fi
