#!/usr/bin/env bash
set -euo pipefail
if [[ $(git branch --show-current) != main ]]; then
  echo 'Run this from main.' >&2
  exit 1
fi
if [[ ${GITHUB_ACTIONS:-} != true ]]; then
  git push -u origin main
fi
git fetch origin main gh-pages
if [[ $(git rev-parse HEAD) != $(git rev-parse origin/main) ]]; then
  echo 'A newer main commit exists. Skipping this deployment.'
  exit 0
fi
tree=$(git rev-parse HEAD:docs)
if [[ $tree != $(git rev-parse 'origin/gh-pages^{tree}') ]]; then
  git cat-file -e HEAD:docs/index.html
  git config user.name >/dev/null || git config user.name 'Drift publisher'
  git config user.email >/dev/null || git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
  commit=$(git commit-tree "$tree" -p origin/gh-pages -m "Publish Drift from $(git rev-parse --short HEAD)")
  git push origin "$commit:refs/heads/gh-pages"
fi
# Pushes made with GITHUB_TOKEN do not trigger a Pages build automatically.
if [[ ${GITHUB_ACTIONS:-} == true ]]; then
  gh api -X POST "repos/$GITHUB_REPOSITORY/pages/builds"
fi
