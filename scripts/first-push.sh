#!/usr/bin/env bash
# Push the CURRENT branch to GitHub. Shows what it will do and asks you to type yes.
cd "$(dirname "$0")/.." || exit 1
REPO_URL="https://github.com/pavanbr041207-droid/artist-webplaform.git"

# Accept yes in any capitals, ignoring spaces (YES, Yes, " yes ").
is_yes() {
  v=$(printf '%s' "$1" | tr -d '[:space:]' | tr '[:upper:]' '[:lower:]')
  [ "$v" = "yes" ]
}

command -v git >/dev/null 2>&1 || { echo "ERROR: git is not installed."; exit 1; }
[ -d .git ] || { echo "ERROR: no .git folder here. Unzip the full ZIP and keep the hidden .git folder."; exit 1; }

BRANCH=$(git branch --show-current)
[ -n "$BRANCH" ] || { echo "ERROR: no branch is checked out."; exit 1; }

if git remote get-url origin >/dev/null 2>&1; then
  TARGET=$(git remote get-url origin)
else
  TARGET="$REPO_URL (origin not set yet, will be added)"
fi

echo "Branch to push : $BRANCH"
echo "Target         : $TARGET"
echo "Latest commits :"; git log --oneline | head -5
echo "This pushes ONLY this branch. It never force-pushes."
if [ "${NO_PROMPT:-0}" = "1" ]; then echo "NO_PROMPT set: cancelled."; exit 0; fi
read -r -p "Type yes to push: " ans
is_yes "$ans" || { echo "Cancelled. Nothing pushed. (Type the word yes to push.)"; exit 0; }

git remote get-url origin >/dev/null 2>&1 || git remote add origin "$REPO_URL"
if git push -u origin "$BRANCH"; then
  echo "DONE. Pushed $BRANCH."
  git ls-remote --heads origin
else
  echo "FAILED. Paste the error text above to Claude. Do NOT force-push."
  exit 1
fi
