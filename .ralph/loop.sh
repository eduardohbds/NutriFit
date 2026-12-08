  claude -p "$(cat .ralph/PROMPT.md)" --dangerously-skip-permissions --max-turns 80 2>&1 | tee -a .ralph/loop.log || sleep 1800
  agy -p "$(cat .ralph/REVISOR.md)" 2>&1 | tee -a .ralph/loop.log || sleep 1800
