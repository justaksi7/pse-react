## Erklärung

Der Banker's Algorithmus (auch bekannt als Bankiersalgorithmus) ist ein Algorithmus, der in Betriebssystemen verwendet wird, um Deadlocks zu vermeiden, indem er sicherstellt, dass alle Prozesse sicher ihre benötigten Ressourcen anfordern können. Er basiert auf der Annahme, dass das System die Ressourcen so verwalten kann, dass kein Deadlock entsteht, solange es sich in einem sicheren Zustand befindet.

### Ausgangssituation

Angenommen, wir haben:

- **5 Prozesse:** P1, P2, P3, P4, P5
- **4 Ressourcenarten:** R1, R2, R3, R4

Jede Ressource kann in einer bestimmten Menge verfügbar sein. Ein Prozess kann Ressourcen anfordern, diese nutzen und später wieder freigeben.

### Ablauf des Algorithmus

Der Algorithmus funktioniert in zwei Schritten:

1. **Ressourcenanforderung prüfen:** Wenn ein Prozess Ressourcen anfordert, wird geprüft:
   - Ob die Anforderung kleiner oder gleich dem `Need` ist.
   - Ob die Anforderung kleiner oder gleich dem `Available` ist.
2. **Sicherheitsprüfung:** Es wird geprüft, ob das System nach der Zuweisung der Ressourcen in einem sicheren Zustand bleibt. Ein Zustand ist sicher, wenn eine Reihenfolge existiert, in der alle Prozesse ihre Anforderungen erfüllen können.

### Beispiel

#### Gegebene Daten:

```latex
\[ 
Max = 
\begin{bmatrix} 
7 & 5 & 3 & 4 \\ 
3 & 2 & 2 & 2 \\ 
9 & 0 & 2 & 2 \\ 
2 & 2 & 2 & 2 \\ 
4 & 3 & 3 & 3 
\end{bmatrix}, 
\quad 
Allocation = 
\begin{bmatrix} 
0 & 1 & 0 & 1 \\ 
2 & 0 & 0 & 1 \\ 
3 & 0 & 2 & 1 \\ 
2 & 1 & 1 & 0 \\ 
0 & 0 & 2 & 1 
\end{bmatrix}, 
\quad 
Available = 
\begin{bmatrix} 
3, & 3, & 2, & 2 
\end{bmatrix} 
\]
\quad 
Need = Max - Allocation =
\begin{bmatrix}
7 & 4 & 3 & 3 \\
1 & 2 & 2 & 1 \\
6 & 0 & 0 & 1 \\
0 & 1 & 1 & 2 \\
4 & 3 & 1 & 2
\end{bmatrix}
```

