# Einführung in den Linux Scheduler und EEVDF

## Überblick  
Der Scheduler ist das Herzstück eines Betriebssystems und bestimmt, welcher Prozess wann auf der CPU ausgeführt wird. In der Linux Kernel Version 6.6 wurde der bisher verwendete Completely Fair Scheduler (CFS) durch den Algorithmus **EEVDF** (Earliest Eligible Virtual Deadline First) ersetzt.

EEVDF ist ein dynamischer Prioritätsalgorithmus, der Fairness und Echtzeitfähigkeit in Soft-Realtime-Systemen sicherstellt.

---

## Grundlegende Konzepte und Variablen

- **Virtual Time (vT):**  
  Eine normalisierte Zeitachse, die als Basis für die Zuteilung von CPU-Zeit dient.

- **Eligibility** 
   bestimmt welche Prozesse zur Auswahl stehen: Ein Prozess ist eligible wenn (a) sein Lag > 0 oder (b) es der erste Scheduling-Durchlauf ist. 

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

## 📌 Schritt-für-Schritt Anleitung

 

**Ausführungsregeln**:  
1. Sammle alle eligible Prozesse  
2. Wähle den mit der kleinsten virtuellen Deadline  
3. Bei gleichen Deadlines: Niedrigere PID gewinnt  
4. Alle Eligible Tasks auswählen und den nächsten Task.

**Berechnungsbeispiele**:  
- **Für ausgeführten Prozess**:  
  `Neuer_Lag = -exceeded_time`  
  `Neue_Deadline = timeslice- exceeded`  

- **Für wartende Prozesse**:  
  `Neuer_Lag = alter_Lag + exceeded_time`  
  `Neue_Deadline = alte_Deadline + exceeded_time`  

**Beispieldaten**:  
| PID | Lag | Deadline | Runs next| Eligible |  
|-----|-----|----------|---------|----------|  
| P1  | 0.5 | 12.3     | nein       | Ja       |  
| P2  | -0.2| 15.1     | nein       | Nein     |  
| P3  | 1.1 | 10.7     | ja      | Ja       |  

In diesem Fall würde **P3** als nächstes laufen (kleinste Deadline unter Eligible-Prozessen).  

**Wichtige Hinweise**:  
- Vergessen Sie nicht Prozesse im ersten Durchlauf als eligible zu markieren  
- Achten Sie auf das Vorzeichen beim Lag-Update  
- Die Deadline-Berechnung berücksichtigt immer den ursprünglichen Lag  


**Typische Fehler**:  
1. Eligibility falsch gesetzt (besonders im ersten Durchlauf)  
2. Vorzeichenfehler bei Lag-Berechnungen  
3. Übersehen des original_lag in der Deadline-Berechnung  


## Weiterführende Literatur & Quellen

- [Wikipedia: Earliest eligible virtual deadline first scheduling](https://en.wikipedia.org/wiki/Earliest_eligible_virtual_deadline_first_scheduling)  
- [Phoronix: EEVDF Scheduler Merged For Linux 6.6](https://www.phoronix.com/) (Suche nach „EEVDF“)  
- O'Reilly: *Understanding the Linux Kernel*, 3rd Edition  
- [LWN.net (Linux Weekly News)](https://lwn.net/)

---

## Hinweis

Die Implementierung von EEVDF im Linux-Kernel ist komplex und befindet sich in ständiger Weiterentwicklung. Die öffentliche Dokumentation ist begrenzt. Für ein tiefes Verständnis empfiehlt sich das Studium des Kernel-Quellcodes.
