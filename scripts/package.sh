#!/usr/bin/env bash
# Make a ZIP (files + Git history) and a Git bundle of the last COMMIT. Runs a secret scan first.
# Output goes to the packages/ folder (ignored by Git). Env: NO_PROMPT=1
cd "$(dirname "$0")/.." || exit 1

# Accept yes in any capitals, ignoring spaces (YES, Yes, " yes ").
is_yes() {
  v=$(printf '%s' "$1" | tr -d '[:space:]' | tr '[:upper:]' '[:lower:]')
  [ "$v" = "yes" ]
}

command -v git >/dev/null 2>&1 || { echo "ERROR: git is not installed."; exit 1; }
command -v zip >/dev/null 2>&1 || { echo "ERROR: zip is not installed."; exit 1; }
[ -d .git ] || { echo "ERROR: no .git folder here."; exit 1; }

echo "== secret scan =="
bash scripts/secret-scan.sh || { echo "Packaging stopped: fix the secret-scan problem first."; exit 1; }

if [ -n "$(git status --porcelain)" ]; then
  echo "WARNING: uncommitted changes exist. The ZIP holds only the last COMMIT, not these:"
  git status --short
  if [ "${NO_PROMPT:-0}" != "1" ]; then
    read -r -p "Continue anyway? Type yes: " ans
    is_yes "$ans" || { echo "Cancelled. (Type the word yes to continue.)"; exit 0; }
  fi
fi

BRANCH=$(git branch --show-current)
SHA=$(git rev-parse --short HEAD)
SAFE_BRANCH=$(echo "$BRANCH" | tr '/' '-')
NAME="artist-portfolio-${SAFE_BRANCH}-${SHA}"
OUT="packages"
mkdir -p "$OUT"
rm -f "$OUT/$NAME.zip" "$OUT/$NAME.gitbundle"

git archive --format=zip -o "$OUT/$NAME.zip" HEAD || { echo "FAILED: git archive"; exit 1; }
zip -qr "$OUT/$NAME.zip" .git                   || { echo "FAILED: adding .git to ZIP"; exit 1; }
git bundle create "$OUT/$NAME.gitbundle" --all >/dev/null 2>&1 || { echo "FAILED: git bundle"; exit 1; }

echo "== verify =="
git bundle verify "$OUT/$NAME.gitbundle" >/dev/null 2>&1 && echo "PASS  bundle verifies" || echo "FAIL  bundle verify"
LIST=$(unzip -Z1 "$OUT/$NAME.zip" | grep -v '^\.git/')
BAD=$(echo "$LIST" | grep -E '(^|/)(node_modules|\.next)/|(^|/)\.env' | grep -v -E '(^|/)\.env\.example$')
if [ -n "$BAD" ]; then echo "FAIL  forbidden files in ZIP:"; echo "$BAD"; exit 1; else echo "PASS  no node_modules, .next or real .env in ZIP"; fi
echo "$LIST" | grep -q '^AGENTS.md$'  && echo "PASS  AGENTS.md present"  || echo "FAIL  AGENTS.md missing"
echo "$LIST" | grep -q '^run.sh$'     && echo "PASS  run.sh present"     || echo "FAIL  run.sh missing"
unzip -Z1 "$OUT/$NAME.zip" | grep -q '^\.git/HEAD$' && echo "PASS  Git history inside ZIP" || echo "FAIL  Git history missing"

echo
echo "Branch : $BRANCH"
echo "Commit : $(git rev-parse HEAD)"
echo "ZIP    : $OUT/$NAME.zip"
echo "Bundle : $OUT/$NAME.gitbundle"
