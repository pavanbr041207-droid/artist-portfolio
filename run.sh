#!/usr/bin/env bash
# Launcher menu (macOS). Run:  bash run.sh
cd "$(dirname "$0")" || exit 1

while true; do
  echo
  echo "=========== Artist Portfolio ==========="
  echo "Branch: $(git branch --show-current 2>/dev/null)"
  echo "1) Push current branch to GitHub (asks yes first)"
  echo "2) Install and run all checks"
  echo "3) Start the site (http://localhost:3000)"
  echo "4) Make ZIP + Git bundle"
  echo "5) Admin tool: edit works, pictures, text (http://127.0.0.1:3100)"
  echo "6) Publish content changes (commit + push, asks yes first)"
  echo "7) Launch checklist: is the site ready to show the world?"
  echo "8) Live check: test your real website address"
  echo "9) Quit"
  read -r -p "Choose 1-9: " choice
  case "$choice" in
    1) bash scripts/first-push.sh ;;
    2) bash scripts/check.sh ;;
    3)
      if [ -d node_modules ]; then
        npm run dev
      else
        echo "Packages are not installed in this folder yet. Choose option 2 first (it installs, checks, then offers to start the site)."
      fi
      ;;
    4) bash scripts/package.sh ;;
    5)
      echo "Starting the admin tool. Leave this window open while you work. Press Ctrl + C to stop it."
      node --experimental-strip-types --no-warnings tools/admin/server.ts
      ;;
    6) bash scripts/publish.sh ;;
    7) node --experimental-strip-types --no-warnings tools/launch-check.ts ;;
    8)
      read -r -p "Your live address (for example https://your-name.pages.dev): " addr
      [ -n "$addr" ] && node --experimental-strip-types --no-warnings tools/live-check.ts "$addr"
      ;;
    9|q|Q) echo "Bye."; exit 0 ;;
    *) echo "Please type a number from 1 to 9." ;;
  esac
done
