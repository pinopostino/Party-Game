# LUNATICI — Festa al Luna Park

Party game da tavolo in 3D, nel browser e multigiocatore: gli animali scappati dallo zoo passano la notte al luna park sulla luna.

## Avviarlo
```bash
pnpm install
pnpm dev        # apre http://localhost:5173  ("Lo zoo è scappato!")
pnpm verify     # typecheck + test + build di tutto
```

## Per gli agenti AI
Leggete `AGENTS.md` (la bibbia del gioco) e poi `tasks/README.md`. Il comando per prendere lavoro è:
```bash
node tools/task.mjs next --tier <A|B|C> --agent <nome-modello>
```
