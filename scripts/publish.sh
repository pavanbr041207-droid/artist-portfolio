#!/usr/bin/env bash
# Put your content changes (text + pictures made in the admin tool) into Git and push them.
# A free host (Cloudflare Pages) then rebuilds the site by itself. Asks you to type yes first.
cd "$(dirname "$0")/.." || exit 1

# Accept yes in any capitals, ignoring spaces.
is_yes() {
  v=$(printf '%s' "$1" | tr -d '[:space:]' | tr '[:upper:]' '[:lower:]')
  [ "$v" = "yes" ]
}

command -v git >/dev/null 2>&1 || { echo "ERROR: git is not installed."; exit 1; }
command -v node >/dev/null 2>&1 || { echo "ERROR: node is not installed."; exit 1; }
[ -d .git ] || { echo "ERROR: no .git folder here. Use the full unzipped project folder."; exit 1; }

echo "== checking your content =="
node --experimental-strip-types --no-warnings -e '
import("./src/content/load.ts").then(({ loadContent }) => {
  const c = loadContent();
  const shown = c.artworks.filter((a) => a.published).length;
  console.log("Content is valid: " + c.artworks.length + " works (" + shown + " published), " + c.achievements.length + " achievements, " + c.services.length + " services.");
  if (c.settings.allowSearchIndexing === false) console.log("Note: search engines are still blocked (turn it on in the admin tool when you are ready).");
}).catch((e) => { console.error("PROBLEM: " + e.message); process.exit(1); });
' || { echo "Fix the problem above in the admin tool, then run this again. Nothing was published."; exit 1; }

CHANGES=$(git status --porcelain -- content public/uploads)
if [ -z "$CHANGES" ]; then
  echo "Nothing to publish: your content has no changes since the last commit."
  exit 0
fi
echo
echo "Changes to publish:"
echo "$CHANGES"
BRANCH=$(git branch --show-current)
echo
echo "Branch: $BRANCH"
echo "The live site is built from the branch your host watches (normally main)."
echo "If you are on another branch, merge it into main on GitHub afterwards (Pull Request)."
if [ "${NO_PROMPT:-0}" = "1" ]; then echo "NO_PROMPT set: cancelled."; exit 0; fi
read -r -p "Type yes to commit and push these changes: " ans
is_yes "$ans" || { echo "Cancelled. Nothing was committed or pushed. (Type the word yes to publish.)"; exit 0; }

git add -- content public/uploads || exit 1
git commit -q -m "content: update site content ($(date +%Y-%m-%d))" || { echo "FAILED to commit."; exit 1; }
if git push -u origin "$BRANCH"; then
  echo "DONE. Pushed to $BRANCH."
else
  echo "Committed on your computer, but the push FAILED. Paste the error above to Claude. Do NOT force-push."
  exit 1
fi
