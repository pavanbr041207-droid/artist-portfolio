#!/usr/bin/env bash
# Install packages and run every check. Prints a PASS/FAIL summary and saves a full log.
# Audit findings are shown as WARN and do NOT block (a deploy gate can enforce them later).
# Env options: SKIP_INSTALL=1 (skip npm install), NO_PROMPT=1 (never ask questions)
cd "$(dirname "$0")/.." || exit 1

# Accept yes in any capitals, ignoring spaces (YES, Yes, " yes ").
is_yes() {
  v=$(printf '%s' "$1" | tr -d '[:space:]' | tr '[:upper:]' '[:lower:]')
  [ "$v" = "yes" ]
}

for c in node npm; do
  command -v "$c" >/dev/null 2>&1 || { echo "ERROR: $c is not installed."; exit 1; }
done
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null)
if [ -z "$NODE_MAJOR" ] || [ "$NODE_MAJOR" -lt 22 ]; then
  echo "ERROR: Node 22 or higher is needed. You have: $(node --version 2>/dev/null)"; exit 1
fi

mkdir -p logs
LOG="logs/check-$(date +%Y%m%d-%H%M%S).txt"
RESULTS=""
FAILED=0
AUDIT_WARN=0
LOCK_NOTE=0
rc=0

step() {
  name="$1"; shift
  echo "== $name ==" | tee -a "$LOG"
  "$@" 2>&1 | tee -a "$LOG"
  rc=${PIPESTATUS[0]}
  if [ "$rc" -eq 0 ]; then RESULTS="${RESULTS}PASS  ${name}\n"; else RESULTS="${RESULTS}FAIL  ${name}\n"; FAILED=1; fi
}

audit_step() {
  TMPAUDIT=$(mktemp)
  echo "== audit ==" | tee -a "$LOG"
  npm audit --audit-level=high > "$TMPAUDIT" 2>&1
  rc=$?
  tee -a "$LOG" < "$TMPAUDIT"
  COUNT=$(grep -E -m1 '[0-9]+ vulnerabilit' "$TMPAUDIT")
  rm -f "$TMPAUDIT"
  if [ "$rc" -eq 0 ]; then
    RESULTS="${RESULTS}PASS  audit (no high or critical)${COUNT:+ - $COUNT}\n"
  else
    RESULTS="${RESULTS}WARN  audit - ${COUNT:-could not complete, or found issues}\n"
    AUDIT_WARN=1
  fi
}

summary() {
  echo
  echo "============ SUMMARY ============"
  printf "%b" "$RESULTS"
  echo "Full log saved: $LOG"
  if [ "$FAILED" -ne 0 ]; then
    echo "Something FAILED. Paste the error text from the log to Claude (error text only)."
  fi
  if [ "$AUDIT_WARN" -ne 0 ]; then
    echo "NOTE: audit WARN does not block. Do NOT run 'npm audit fix --force' (it can break the site)."
    echo "      Paste the audit part of the log to Claude."
  fi
  if [ "$LOCK_NOTE" -ne 0 ]; then
    echo "NOTE: package-lock.json is new or changed by npm install. Upload it to Claude so it can be committed."
  fi
}

if [ "${SKIP_INSTALL:-0}" = "1" ]; then
  RESULTS="${RESULTS}SKIP  install (SKIP_INSTALL=1)\n"
else
  step "install" npm install
  if git rev-parse --git-dir >/dev/null 2>&1 && [ -n "$(git status --porcelain package-lock.json 2>/dev/null)" ]; then
    LOCK_NOTE=1
  fi
  if [ "$rc" -ne 0 ]; then summary; exit 1; fi
fi

step "lint"      npm run lint
step "typecheck" npm run typecheck
step "test"      npm test
step "build"     npm run build
step "static-export" npm run build:static
audit_step

summary
[ "$FAILED" -eq 0 ] || exit 1

if [ "${NO_PROMPT:-0}" != "1" ]; then
  read -r -p "All checks passed. Start the site at http://localhost:3000 now? (yes/no): " ans
  is_yes "$ans" && exec npm run dev
fi
exit 0
