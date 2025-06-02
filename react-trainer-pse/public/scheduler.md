Einführung in den Linux Scheduler und EEVDF
Der Scheduler ist das Herzstück eines Betriebssystems. Er entscheidet, welcher Prozess wann auf der CPU ausgeführt wird. In der Linux Kernel Version 6.6 wurde der bisher genutzte CFS (Completely Fair Scheduler) durch den Algorithmus EEVDF (Earliest Eligible Virtual Deadline First) ersetzt.

EEVDF ist ein dynamischer Prioritäts-Algorithmus, der darauf abzielt, Fairness und Echtzeitfähigkeit in Soft-Realtime-Systemen sicherzustellen.

Grundlegende Konzepte und Variablen
Virtual Time (vT):
Eine normalisierte Zeitachse, die als Basis für die Zuteilung von CPU-Zeit dient.

Eligible Time (eT):
Der Zeitpunkt, ab dem ein Prozess berechtigt ist, CPU-Zeit zu erhalten.

Virtual Request:
Die Anfrage eines Prozesses nach CPU-Zeit.

Virtual Deadline (vd):
Der Zeitpunkt, bis zu dem ein virtueller Request idealerweise abgearbeitet sein sollte. Der Scheduler nutzt diese Deadline, um den nächsten Prozess auszuwählen.

Lag:
Differenz zwischen der virtuellen Zeit und der tatsächlich erhaltenen CPU-Zeit.

Positiver Lag: Prozess hat CPU-Zeit "geschuldet" bekommen.

Negativer Lag: Prozess hat mehr CPU-Zeit erhalten als sein Anteil.

Berechnung der Virtual Deadlines (vd)
Die Berechnung der Virtual Deadlines ist das Herzstück von EEVDF. Vereinfacht gilt:

Prozesse mit positivem Lag (also CPU-Zeit-Schulden) erhalten frühere Deadlines.

Die Fair Share eines Prozesses bestimmt, wie stark der Lag die Deadline beeinflusst.

Prozesse mit größerer Fair Share bekommen bevorzugt frühere Deadlines.

Auswahl des nächsten Tasks
Der Scheduler wählt immer den Prozess mit der frühesten virtuellen Deadline aus. Dadurch wird garantiert, dass Prozesse, die CPU-Zeit "schulden", priorisiert behandelt werden.

Beispiel-Szenario
Angenommen, drei Prozesse (P1, P2, P3) mit verschiedenen Time Slices (TS) bzw. Fair Shares:

Prozess	Time Slice (TS)
P1	2
P2	1
P3	1

Start: Alle starten gleichzeitig. Lag = 0. Virtual Deadlines werden nach TS berechnet.

Nach einiger Zeit: P2 und P3 verbrauchen ihre Zeitscheiben, haben jetzt positiven Lag. P1 läuft bis sein TS abgelaufen ist. Alle Prozesse haben nun positiven Lag.

Neuer Prozess (P4): TS = 1, startet mit Lag 0 und einer neuen Deadline.

Prozessende (P2): P2 beendet die Ausführung. Scheduler entfernt P2 und berechnet die Deadlines der verbleibenden Prozesse neu.

Auswirkungen bei Hinzufügen oder Entfernen von Prozessen
Das Hinzufügen oder Entfernen eines Prozesses führt zur Neuberechnung der Deadlines aller verbleibenden Prozesse. Diese Dynamik stellt Fairness und eine korrekte CPU-Zuteilung sicher.

Quellen und weiterführende Literatur
Wikipedia: Earliest eligible virtual deadline first scheduling

Phoronix: EEVDF Scheduler Merged For Linux 6.6 (Suche auf phoronix.com nach "EEVDF")

O'Reilly Online Books: Understanding the Linux Kernel, 3rd Edition

LWN.net (Linux Weekly News)

Wichtiger Hinweis
Die Implementierung von EEVDF im Linux-Kernel ist komplex und in ständiger Weiterentwicklung. Öffentliche Dokumentationen sind begrenzt. Für ein tiefes Verständnis empfiehlt sich das Studium des Kernel-Quellcodes.