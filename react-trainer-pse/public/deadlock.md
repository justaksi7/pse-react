# Deadlock Detection - Zyklus-Erkennungsalgorithmus

## Überblick

Die Deadlock-Erkennung ist ein kritischer Algorithmus in Betriebssystemen zur Identifizierung von Verklemmungen in Ressourcen-Allokations-Graphen. Dieses interaktive Training hilft Ihnen dabei, den Zyklus-Erkennungsalgorithmus per Hand auszuführen.

## Konzepte

### Prozess-Ressourcen-Graph (PRG)

Ein Prozess-Ressourcen-Graph ist ein gerichteter Graph, der die Beziehungen zwischen Prozessen und Ressourcen darstellt:

- **Prozesse (P)**: Dargestellt als Kreise (P1, P2, P3, ...)
- **Ressourcen (R)**: Dargestellt als Quadrate (R1, R2, R3, ...)
- **Kanten**:
  - **Anfrage-Kanten (P→R)**: Ein Prozess fordert eine Ressource an (gestrichelte Linie)
  - **Zuweisungs-Kanten (R→P)**: Eine Ressource ist einem Prozess zugeteilt (durchgezogene Linie)

### Deadlock-Bedingung

Ein Deadlock liegt vor, wenn **alle vier Coffman-Bedingungen** erfüllt sind:
1. **Mutual Exclusion**: Ressourcen können nur exklusiv genutzt werden
2. **Hold and Wait**: Prozesse halten Ressourcen und warten auf weitere
3. **No Preemption**: Ressourcen können nicht gewaltsam entzogen werden  
4. **Circular Wait**: Es existiert ein Zyklus von wartenden Prozessen

### Zyklus-Erkennung

Die Zyklus-Erkennung erfolgt durch **Tiefensuche (DFS)** im Graphen:

```
Algorithmus:
1. Beginne bei einem beliebigen Knoten
2. Folge den ausgehenden Kanten
3. Markiere besuchte Knoten in einer Liste L
4. Wenn ein bereits besuchter Knoten erneut erreicht wird → Zyklus gefunden!
```

## Interaktive Ausführung

### Spielregeln

1. **Erster Klick**: Wählen Sie einen beliebigen Startknoten
2. **Folgende Klicks**: Klicken Sie nur auf Knoten, die über eine ausgehende Kante erreichbar sind
3. **Backtracking**: Klick auf bereits besuchten Knoten entfernt alle nachfolgenden Knoten
4. **Zyklus-Erkennung**: Erreichen Sie einen bereits besuchten Knoten → Zyklus gefunden!

### Visuelles Feedback

- **🟡 Gelbe Knoten**: Bereits besucht und in Liste L
- **🟡 Gelbe Kanten**: Teil des aktuellen Pfads
- **🔴 Rote Knoten**: Fehlerhafter Klick (kurzzeitig)
- **🔴 Rote Kanten**: Erkannter Zyklus (bei Erfolg)

### Besuchte Liste (L)

Die Liste L zeigt alle besuchten Knoten in chronologischer Reihenfolge:
- Der **aktuelle Knoten** ist hervorgehoben
- Bei Backtracking werden nachfolgende Knoten entfernt
- Ein Zyklus wird erkannt, wenn ein Knoten bereits in L vorhanden ist

## Strategien

### Systematische Suche

1. **Vollständige Traversierung**: Versuchen Sie alle ausgehenden Kanten
2. **Tiefenorientiert**: Folgen Sie einem Pfad bis zum Ende
3. **Backtracking nutzen**: Kehren Sie zu Verzweigungspunkten zurück

### Häufige Fehler vermeiden

- ❌ Klick auf nicht verbundene Knoten
- ❌ Überspringen von möglichen Pfaden  
- ❌ Vorzeitiges Aufgeben bei längeren Pfaden

## Bewertung

Ihre Leistung wird bewertet nach:

- **⏱️ Zeit**: Schnellere Erkennung = höhere Punkte
- **🖱️ Klicks**: Weniger Klicks = effizienter
- **✅ Vollständigkeit**: Alle Zyklen gefunden

### Punkteformel

```
Score = 1000 - (Zeit - 30s) × 2 - (Klicks - Minimum) × 5 + Vollständigkeitsbonus
```

## Praxisrelevanz

Die Deadlock-Erkennung ist essentiell für:

- **Betriebssysteme**: Erkennung und Auflösung von Ressourcenkonflikten
- **Datenbanken**: Vermeidung von Transaktions-Deadlocks  
- **Verteilte Systeme**: Koordination von Ressourcenzugriffen
- **Nebenläufige Programmierung**: Thread-Synchronisation

## Tipps für den Erfolg

1. **📊 Graphstruktur analysieren**: Verstehen Sie die Verbindungen
2. **🎯 Systematisch vorgehen**: Keine Kante unversucht lassen
3. **🔄 Backtracking nutzen**: Kehren Sie zu Verzweigungen zurück
4. **⚡ Effizienz**: Minimieren Sie überflüssige Klicks
5. **🧠 Muster erkennen**: Typische Zyklus-Strukturen identifizieren

---

**Viel Erfolg beim Training des Deadlock-Erkennungsalgorithmus! 🎯**
