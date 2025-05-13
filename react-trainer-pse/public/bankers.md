# Banker's Algorithmus (Bankiersalgorithmus)

Der Banker's Algorithmus ist ein Verfahren zur **Vermeidung von Deadlocks** in Betriebssystemen. Er prüft, ob eine Ressourcenanforderung **sicher** erfüllt werden kann, ohne das System in einen unsicheren Zustand zu versetzen.

---

## Ausgangssituation

Angenommen, wir haben:

- **5 Prozesse**: P1, P2, P3, P4, P5  
- **4 Ressourcenarten**: R1, R2, R3, R4

Jede Ressource kann mehrfach vorhanden sein. Prozesse können Ressourcen anfordern, nutzen und wieder freigeben.

---

## Ablauf des Algorithmus

### 1. Ressourcenanforderung prüfen

- Ist die **Anforderung ≤ Need**?
- Ist die **Anforderung ≤ Available**?

Nur wenn beide Bedingungen erfüllt sind, geht der Algorithmus zum nächsten Schritt über.

### 2. Sicherheitsprüfung

- Temporär werden die Ressourcen zugewiesen.
- Dann prüft der Algorithmus, ob **alle Prozesse** in irgendeiner Reihenfolge erfolgreich abgeschlossen werden können.
- Ist das möglich, bleibt das System **in einem sicheren Zustand**.

Wenn **nicht**, wird die Anforderung abgelehnt.

---

## Beispiel

### Gegeben:

#### Max-Matrix

| P  | R1 | R2 | R3 | R4 |
|----|----|----|----|----|
| P1 |  7 |  5 |  3 |  4 |
| P2 |  3 |  2 |  2 |  2 |
| P3 |  9 |  0 |  2 |  2 |
| P4 |  2 |  2 |  2 |  2 |
| P5 |  4 |  3 |  3 |  3 |

#### Allocation-Matrix

| P  | R1 | R2 | R3 | R4 |
|----|----|----|----|----|
| P1 |  0 |  1 |  0 |  1 |
| P2 |  2 |  0 |  0 |  1 |
| P3 |  3 |  0 |  2 |  1 |
| P4 |  2 |  1 |  1 |  0 |
| P5 |  0 |  0 |  2 |  1 |

#### Available-Ressourcen

`[3 3 2 2]`

---

### Need-Matrix (Max - Allocation)

| P  | R1 | R2 | R3 | R4 |
|----|----|----|----|----|
| P1 |  7 |  4 |  3 |  3 |
| P2 |  1 |  2 |  2 |  1 |
| P3 |  6 |  0 |  0 |  1 |
| P4 |  0 |  1 |  1 |  2 |
| P5 |  4 |  3 |  1 |  2 |

---

## Sicherheitsprüfung

Der Algorithmus versucht, eine Reihenfolge zu finden, z. B.:
P1 → P3 → P4 → P5 → P2


Wenn alle Prozesse in einer solchen Reihenfolge ausgeführt werden können, ist der Zustand **sicher**.

Wenn z. B. ein Prozess blockiert, weil nicht genug Ressourcen verfügbar sind, und keine andere Reihenfolge möglich ist, ist der Zustand **unsicher**.

---

## UI-Hinweise (Trainer)

- Die oberen Tabellen zeigen **Aktuelle Zuweisungen** und **Maximalbedarf**.
- Die untere Tabelle zeigt die **verfügbaren Ressourcen**.
- Bei Klick auf **„Show Erklärung“** erscheint diese Datei als Hilfe.
- Unsichere Zustände (z. B. durch eine Anforderung von P2) werden deutlich gekennzeichnet.

---

## Fazit

Der Banker's Algorithmus hält das System **in einem sicheren Zustand**, indem er Ressourcenanforderungen **nur genehmigt**, wenn dadurch **kein Deadlock entstehen kann**.

