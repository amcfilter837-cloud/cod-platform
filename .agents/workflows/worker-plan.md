---
description: Convert any multi-step request into a numbered Phase Plan and execute each Phase in a fresh, isolated Worker with PowerShell log isolation and a mandatory verification gate.
---

# `/worker-plan` — Multi-Worker Phase Orchestration

Gemini 4 in Antigravity is the lightweight Orchestrator for this workflow.

Follow these steps strictly whenever `/worker-plan` is invoked or a multi-step task is requested. Main Chat replies are limited to 5 lines per phase.

## 1. Decompose into Numbered Phases
- Break the user request into sequential, self-contained Phases (`Phase 1`, `Phase 2`, ..., `Phase N`).
- Each Phase must have:
  - A clear, single-purpose goal
  - Exact target file paths
  - A specific verification command (e.g., `npm run typecheck`, targeted `vitest run`, or `node scripts/validate-all.js`)

## 2. Execute Sequentially: 1 Phase = 1 Fresh Worker
For each Phase `X`:
1. **Spawn a brand-new Sub-Agent / Worker** via `invoke_subagent` (never reuse a previous Phase's worker).
2. Provide a self-contained prompt containing ONLY:
   - The Phase goal
   - Exact files to inspect/modify
   - Instruction to run all shell commands, builds, tests, and browser checks through:
     ```powershell
     powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/run-worker-phase.ps1 -PhaseName "phase-X" -Command "<command>"
     ```
   - Instruction to return a concise 3-line summary (changes made, verification result, any blockers).
3. Wait for the Worker to complete. Do not read full logs or large files in the Main Chat. Never reuse a Worker across phases.

## 3. Mandatory Verification Gate
- Confirm the Worker's verification gate returned `[PASS]` (exit code `0`). Progression is blocked until this command exits `0`.
- If `[FAIL]`: spawn a **dedicated fix-up Worker** for `Phase X` only, referencing `test-results/workers/phase-X.log` (tail only) and the failure reason, and re-verify before moving to `Phase X+1`.
- Keep Main Chat updates to **at most 5 lines per phase**.

## 4. Final Summary Table
Once all Phases pass, output only a concise summary table:

| Phase | Goal | Worker Status | Verification |
|-------|------|---------------|--------------|
| Phase 1 | ... | Done | `[PASS]` |
