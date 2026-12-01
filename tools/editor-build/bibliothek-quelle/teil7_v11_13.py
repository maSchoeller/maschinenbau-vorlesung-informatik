"""Eintraege des Termins 13 (Liste ueber den Index durchgehen). Nur anhaengen, keine fremden Eintraege aendern."""
from helfer import E

LD = "Listen, Tupel & Dicts"

E("range-len", "for i in range(len(liste)):", LD, "V13", "kopf",
  "Geht eine Liste über ihre Indizes durch, damit du Elemente auch ändern kannst.",
  "for i in range(len(liste)):",
  "len(liste) ist die Länge, range(len(liste)) liefert die Indizes 0 bis zum letzten. Mit liste[i] liest du das Element und kannst es auch ändern. Wer nur lesen will, nimmt for p in liste. Wer ändern oder die Nummer braucht, nimmt die Indizes.",
  '''
  werte = [4, 10, 6]
  for i in range(len(werte)):
      werte[i] = werte[i] * 2
  print(werte)
  ''',
  "Wenn du Elemente einer Liste ändern willst oder die Nummer des Elements brauchst.",
  [("Index und Wert ausgeben", 'w = [5, 6, 7]\nfor i in range(len(w)):\n    print(i, w[i])'),
   ("Alle Elemente um 1 erhöhen", 'w = [1, 2, 3]\nfor i in range(len(w)):\n    w[i] = w[i] + 1\nprint(w)')],
  [("Stoppwert um 1 zu groß", 'w = [1, 2, 3]\nfor i in range(len(w) + 1):\n    print(w[i])'),
   ("len vergessen", 'w = [1, 2, 3]\nfor i in range(w):\n    print(i)')],
  ["liste", "index", "len", "for-liste"],
  bez=["range(len"])
