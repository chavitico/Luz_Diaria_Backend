#!/bin/bash
# Regenera las 143 fechas pendientes:
# - Borra los 140 vacíos (2026-09-19 → 2027-02-05) para forzar regeneración
# - Genera las 3 faltantes (2026-07-07, 2026-07-14, 2026-07-15)
# Resistente a fallos: reintentos con backoff, retoma donde quedó

BACKEND="http://localhost:3000"
LOG="/home/user/workspace/regen-all.log"
DB="/home/user/workspace/backend/prisma/dev.db"

# ── Paso 1: borrar los vacíos de la DB ─────────────────────────────────────
echo "[$(date '+%H:%M:%S')] Paso 1: Borrando devocionales vacíos..." | tee -a "$LOG"
sqlite3 "$DB" "DELETE FROM Devotional WHERE biblicalCharacter = '' OR biblicalCharacter IS NULL;" 2>>"$LOG"
DELETED=$(sqlite3 "$DB" "SELECT changes();")
echo "[$(date '+%H:%M:%S')] Borrados: $DELETED registros" | tee -a "$LOG"

# ── Paso 2: construir lista completa de fechas a generar ───────────────────
echo "[$(date '+%H:%M:%S')] Paso 2: Construyendo lista de fechas..." | tee -a "$LOG"

# 3 fechas faltantes dentro del rango bueno
MISSING_DATES=("2026-07-07" "2026-07-14" "2026-07-15")

# 140 fechas: 2026-09-19 → 2027-02-05
START="2026-09-19"
END="2027-02-05"
RANGE_DATES=()
current="$START"
while [[ "$current" < "$END" ]] || [[ "$current" == "$END" ]]; do
  RANGE_DATES+=("$current")
  current=$(date -u -d "$current + 1 day" +%Y-%m-%d)
done

ALL_DATES=("${MISSING_DATES[@]}" "${RANGE_DATES[@]}")
TOTAL=${#ALL_DATES[@]}
echo "[$(date '+%H:%M:%S')] Total fechas a generar: $TOTAL" | tee -a "$LOG"

# ── Paso 3: generar con reintentos ─────────────────────────────────────────
ok=0
failed=()

for date in "${ALL_DATES[@]}"; do
  # Verificar si ya existe y tiene contenido (por si el script se reinicia)
  EXISTS=$(sqlite3 "$DB" "SELECT COUNT(*) FROM Devotional WHERE date='$date' AND biblicalCharacter != '' AND biblicalCharacter IS NOT NULL;")
  if [[ "$EXISTS" == "1" ]]; then
    ok=$((ok + 1))
    echo "[$(date '+%H:%M:%S')] [SKIP] $date — ya existe con contenido ($ok/$TOTAL)" | tee -a "$LOG"
    continue
  fi

  # Hasta 5 intentos con backoff creciente
  success=false
  for attempt in 1 2 3 4 5; do
    if [[ "$attempt" -gt 1 ]]; then
      wait_sec=$((attempt * 8))
      echo "[$(date '+%H:%M:%S')]   Reintento $attempt/$5 para $date — espera ${wait_sec}s..." | tee -a "$LOG"
      sleep "$wait_sec"
    fi

    resp=$(curl -s -X POST "$BACKEND/api/devotional/generate/$date" \
      -H "Content-Type: application/json" --max-time 150 2>&1)

    if echo "$resp" | grep -q '"success":true'; then
      success=true
      break
    fi

    err=$(echo "$resp" | python3 -c "import sys,json
try:
  d=json.load(sys.stdin); print(d.get('error','?'))
except:
  print(sys.stdin.read()[:80])" 2>/dev/null || echo "${resp:0:80}")
    echo "[$(date '+%H:%M:%S')]   Intento $attempt falló: $err" | tee -a "$LOG"
  done

  if $success; then
    ok=$((ok + 1))
    echo "[$(date '+%H:%M:%S')] [OK] $date ($ok/$TOTAL)" | tee -a "$LOG"
    sleep 3
  else
    failed+=("$date")
    echo "[$(date '+%H:%M:%S')] [FAIL] $date — se saltó después de 5 intentos" | tee -a "$LOG"
    sleep 5
  fi
done

echo "" | tee -a "$LOG"
echo "=== FINALIZADO $(date '+%H:%M:%S') ===" | tee -a "$LOG"
echo "Total: $TOTAL | OK: $ok | Fallos: ${#failed[@]}" | tee -a "$LOG"
if [[ ${#failed[@]} -gt 0 ]]; then
  echo "Fechas fallidas: ${failed[*]}" | tee -a "$LOG"
fi
