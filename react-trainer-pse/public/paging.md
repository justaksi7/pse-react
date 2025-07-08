# 🧠 Paging Trainer – Interaktive Lernumgebung

Der **Paging Trainer** ist ein interaktives Tool, um das Verhalten von Paging-Algorithmen wie **FIFO** und **NRU** anhand von simulierten Speicherzugriffen besser zu verstehen und zu üben.

---

## 📋 Ziel

Lerne Schritt für Schritt, wie Seiten im Hauptspeicher geladen, ersetzt und verwaltet werden – je nach gewähltem Paging-Algorithmus.

---

## 🔧 Vorgehen

1. **Modus wählen**: `FIFO` oder `NRU`.
2. **Anzahl der Frames** auswählen (z. B. 3, 4, 5).
3. Eine **Zugriffssequenz** wird automatisch erzeugt.
4. Je nach Modus gibst du deine Lösung ein:
   - **FIFO**: Seitenverlauf in einer Tabelle eintragen.
   - **NRU**: Seiten + R-/M-Bits Schritt für Schritt bearbeiten.
5. Mit **„Überprüfen“** erhältst du sofort Feedback zu deinen Eingaben.
---

## 📦 Modus: FIFO (First-In-First-Out)

**FIFO** ersetzt die Seite, die am längsten im Speicher ist.

### 🔄 Ablauf:

- Du siehst eine 2D-Tabelle mit Spalten für jeden Schritt.
- Trage dort die Seiten ein, die sich im jeweiligen Schritt im Speicher befinden.
- Der Algorithmus verwaltet einen Zeiger (FIFO-Pointer), der die nächste zu ersetzende Seite angibt.

### ✅ Beispiel:

**Zugriffssequenz:** `3 4 2 3 1 4`

**Frames:** 3

| Schritt | Seite | Aktion                | Speicherzustand (FIFO) |
|--------|--------|------------------------|-------------------------|
|   1    |   3    | Miss – Seite 3 rein    | [3, -, -]               |
|   2    |   4    | Miss – Seite 4 rein    | [3, 4, -]               |
|   3    |   2    | Miss – Seite 2 rein    | [3, 4, 2]               |
|   4    |   3    | Hit                    | [3, 4, 2]               |
|   5    |   1    | Miss – Ersetze 3       | [1, 4, 2]               |
|   6    |   4    | Hit                    | [1, 4, 2]               |

---

## 🧮 Modus: NRU (Not Recently Used)

**NRU** verwendet **R-/M-Bits**, um Seiten nach ihrer „Nutzung“ zu klassifizieren:

| Klasse | R | M | Bedeutung                    |
|--------|---|---|------------------------------|
|   0    | 0 | 0 | Nicht benutzt, nicht verändert |
|   1    | 0 | 1 | Nicht benutzt, aber verändert |
|   2    | 1 | 0 | Benutzt, nicht verändert     |
|   3    | 1 | 1 | Benutzt und verändert        |

### 🔄 Ablauf:

- Initialzustand: Frames werden zufällig befüllt mit Seiten + R-/M-Bits.
- **Ab Schritt 1**: Du bearbeitest pro Schritt 1 Tabelle mit:
  - Seite
  - R-Bit (Checkbox)
  - M-Bit (Checkbox)
- Beim „Überprüfen“ wird deine Eingabe mit dem Algorithmus verglichen.
- Alle 4 Schritte werden **R-Bits zurückgesetzt** (wird angezeigt).

### ✅ Beispiel:

**Zugriffssequenz:** `4 3 2 1 5 3`

**Initialzustand (Schritt 0):**

| Frame | Seite | R | M | Klasse |
|-------|-------|---|---|--------|
|   1   |   2   | 1 | 1 |   3    |
|   2   |   4   | 0 | 1 |   1    |
|   3   |   7   | 1 | 0 |   2    |
|   4   |   1   | 0 | 0 |   0    |

**Schritt 1: Zugriff auf Seite 4 → Hit**

→ R-Bit für Seite 4 wird auf 1 gesetzt.

**Schritt 5: Zugriff auf Seite 3**

→ Miss – NRU wählt zuerst Klasse 0 → Seite 1 wird ersetzt.

---

## 🧪 Tipps zur Bearbeitung

- **FIFO-Modus**: Konzentriere dich auf die Reihenfolge der Einlagerung.
- **NRU-Modus**:
  - **R-Bits** werden durch **Zugriff** gesetzt:
    - Bei **Lesezugriff** wird nur das **R-Bit** gesetzt.
    - Bei **Schreibzugriff** werden sowohl das **R-Bit als auch das M-Bit** gesetzt (unabhängig von den aktuellen Werten im Speicher).
  - **M-Bits** werden beim **Ersetzen** **zufällig vergeben**.
  - Erinnere dich: **R-Bits werden alle 4 Schritte zurückgesetzt**.

---

## 💡 Zusatzfunktionen

- 🔁 Navigation durch die Schritte (vor/zurück).
- ✅ Sofortiges Feedback zur Lösung.
- 🎯 Fehlerhafte Eingaben werden visuell hervorgehoben.
- 🧠 Ideal zum Trainieren für Prüfungen!

---

## 📚 Weiterführendes

Wenn du Paging vollständig verstanden hast, kannst du dich an andere Algorithmen wie **LRU**, **Second-Chance**, oder **Clock** wagen.

---

**Viel Erfolg und Spaß beim Trainieren!** 🚀
