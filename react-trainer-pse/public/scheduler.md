# Einführung in den Linux Scheduler und EEVDF

## Überblick  
Der Scheduler ist das Herzstück eines Betriebssystems und bestimmt, welcher Prozess wann auf der CPU ausgeführt wird. In der Linux Kernel Version 6.6 wurde der bisher verwendete Completely Fair Scheduler (CFS) durch den Algorithmus **EEVDF** (Earliest Eligible Virtual Deadline First) ersetzt.

EEVDF ist ein dynamischer Prioritätsalgorithmus, der Fairness und Echtzeitfähigkeit in Soft-Realtime-Systemen sicherstellt.

---

## Grundlegende Konzepte und Variablen

- **Virtual Time (vT):**  
  Eine normalisierte Zeitachse, die als Basis für die Zuteilung von CPU-Zeit dient.

- **Eligible Time (eT):**  
  Der Zeitpunkt, ab dem ein Prozess berechtigt ist, CPU-Zeit zu erhalten.

- **Virtual Request:**  
  Die Anfrage eines Prozesses nach CPU-Zeit.

- **Virtual Deadline (vd):**  
  Der Zeitpunkt, bis zu dem ein virtueller Request idealerweise abgearbeitet sein sollte. Der Scheduler nutzt diese Deadline, um den nächsten Prozess auszuwählen.

- **Lag:**  
  Differenz zwischen der virtuellen Zeit und der tatsächlich erhaltenen CPU-Zeit.  
  - Positiver Lag: Prozess hat CPU-Zeit „geschuldet“ bekommen.  
  - Negativer Lag: Prozess hat mehr CPU-Zeit erhalten als sein Anteil.

---

## Berechnung der Virtual Deadlines (vd)

- Prozesse mit positivem Lag (also CPU-Zeit-Schulden) erhalten frühere Deadlines, um priorisiert zu werden.
- Die **Fair Share** eines Prozesses bestimmt, wie stark der Lag die Deadline beeinflusst.
- Prozesse mit größerer Fair Share bekommen bevorzugt frühere Deadlines.

---

## Auswahl des nächsten Tasks

Der Scheduler wählt immer den Prozess mit der **frühesten virtuellen Deadline** aus. So wird garantiert, dass Prozesse, die CPU-Zeit „schulden“, priorisiert behandelt werden und somit eine faire CPU-Verteilung entsteht.

---

## Beispiel-Szenario

| Prozess | Time Slice (TS) |
|---------|-----------------|
| P1      | 2               |
| P2      | 1               |
| P3      | 1               |

- Start: Alle Prozesse starten gleichzeitig, Lag = 0. Virtual Deadlines werden anhand der Time Slices berechnet.
- Nach einiger Zeit: P2 und P3 verbrauchen ihre Zeitscheiben und haben nun positiven Lag. P1 läuft weiter bis zum Ablauf seines Time Slices.
- Neuer Prozess (P4): TS = 1, startet mit Lag 0 und einer neuen Deadline.
- Prozessende (P2): P2 beendet die Ausführung. Scheduler entfernt P2 und berechnet die Deadlines der verbleibenden Prozesse neu.

---

## Auswirkungen bei Hinzufügen oder Entfernen von Prozessen

Das Hinzufügen oder Entfernen von Prozessen führt zur Neuberechnung der Deadlines aller verbleibenden Prozesse. Dadurch bleibt die CPU-Zuteilung fair und dynamisch.

---

## Weiterführende Literatur & Quellen

- [Wikipedia: Earliest eligible virtual deadline first scheduling](https://en.wikipedia.org/wiki/Earliest_eligible_virtual_deadline_first_scheduling)  
- [Phoronix: EEVDF Scheduler Merged For Linux 6.6](https://www.phoronix.com/) (Suche nach „EEVDF“)  
- O'Reilly: *Understanding the Linux Kernel*, 3rd Edition  
- [LWN.net (Linux Weekly News)](https://lwn.net/)

---

## Hinweis

Die Implementierung von EEVDF im Linux-Kernel ist komplex und befindet sich in ständiger Weiterentwicklung. Die öffentliche Dokumentation ist begrenzt. Für ein tiefes Verständnis empfiehlt sich das Studium des Kernel-Quellcodes.
