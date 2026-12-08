#!/usr/bin/env bash
# Scan Git-tracked files for secret-like content. Exit 1 if anything suspicious is found.
# Works on macOS (bash 3.2, BSD grep).
cd "$(dirname "$0")/.." || exit 1

FOUND=0

# 1) Real env files must never be tracked (only .env.example is allowed)
BAD_ENV=$(git ls-files | grep -E '(^|/)\.env' | grep -v -E '(^|/)\.env\.example$')
if [ -n "$BAD_ENV" ]; then
  echo "SECRET-SCAN FAIL: env file is tracked by Git:"; echo "$BAD_ENV"; FOUND=1
fi

# 2) Key files must never be tracked
BAD_KEYS=$(git ls-files | grep -E '\.(pem|key|p12|pfx)$')
if [ -n "$BAD_KEYS" ]; then
  echo "SECRET-SCAN FAIL: key file is tracked by Git:"; echo "$BAD_KEYS"; FOUND=1
fi

# 3) Secret-looking content in tracked text files (lock file skipped: it holds integrity hashes)
FILES=$(git ls-files | grep -v -E '^package-lock\.json$')
PATTERNS='(api[_-]?key|secret|password|passwd|token)[A-Za-z_]*[[:space:]]*[=:][[:space:]]*["'"'"']?[A-Za-z0-9/+_-]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}'
HITS=$(echo "$FILES" | while IFS= read -r f; do
  [ -f "$f" ] && grep -I -n -i -E "$PATTERNS" "$f" 2>/dev/null | sed "s|^|$f:|"
done)
# .env.example may hold obvious placeholders (server-only, your-..., placeholder, changeme). Only that file gets this allowance.
HITS=$(echo "$HITS" | grep -v -E '^\.env\.example:[0-9]+:.*(server-only|your-|placeholder|changeme)')
# Made-up values in test files may carry the marker "secret-scan: test value". The marker is honoured ONLY under tests/.
HITS=$(echo "$HITS" | grep -v -E '^tests/[^:]+:[0-9]+:.*secret-scan: test value')
if [ -n "$HITS" ]; then
  echo "SECRET-SCAN FAIL: secret-like content found (values hidden):"
  echo "$HITS" | cut -d: -f1,2 | sed 's/$/  <-- check this line/'
  FOUND=1
fi

if [ "$FOUND" -eq 0 ]; then
  echo "SECRET-SCAN PASS: no secret-like content in tracked files."
  exit 0
fi
exit 1
