## Erklärung

Memory Mapping (Speicherabbildung) ist ein Mechanismus in Betriebssystemen, mit dem virtuelle Adressen auf physische Speicherrahmen abgebildet werden. Bei diesem Verfahren wird der Adressraum eines Prozesses in gleich große Seiten unterteilt, die dann auf verfügbare Rahmen im physischen Speicher verteilt werden.

### Ausgangssituation

Angenommen, wir haben:

- **Seitengröße:** 128 Bytes
- **Anzahl physischer Rahmen (Frames):** 4
- **Virtuelle Adressen:** 120, 256, 383, 511, 127

Das bedeutet, der gesamte virtuelle Adressraum umfasst 4 Seiten à 128 Bytes (insgesamt 512 Bytes).

### Ablauf der Zuordnung

1. **Seitennummer berechnen:**  
   Virtuelle Seitennummer = Floor(Adresse / Seitengröße).
2. **Rahmennummer:**  
   Die Seitennummer entspricht dem Index des physischen Rahmens (0-basiert).
3. **Beispielzuordnung:**

| Virtuelle Adresse | Seitennummer (Page) | Rahmen (Frame) |
| ----------------- | ------------------- | -------------- |
| 120               | Floor(120/128)=0    | 0              |
| 256               | Floor(256/128)=2    | 2              |
| 383               | Floor(383/128)=2    | 2              |
| 511               | Floor(511/128)=3    | 3              |
| 127               | Floor(127/128)=0    | 0              |

### Zusammenfassung

- Jede virtuelle Adresse wird durch Division mit der Seitengröße in eine Seitennummer umgewandelt.
- Diese Seitennummer entspricht direkt dem physischen Rahmen.
- Bei unzureichender Zahl physischer Rahmen kann eine Adresse außerhalb des zulässigen Bereichs liegen und führt zu einem Fehler (Page Fault).
