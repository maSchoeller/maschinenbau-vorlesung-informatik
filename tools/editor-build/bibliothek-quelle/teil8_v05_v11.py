"""Roboterbefehle holen (Termin 05) und Text Zeichen fuer Zeichen durchgehen (Termin 11). Nur anhaengen, keine fremden Eintraege aendern."""
from helfer import E

E("roboter-import", "from roboter import *", "Roboter im Lager", "V05", "lesen",
  "Holt die Befehle des Lagerroboters in dein Programm.",
  "from roboter import *",
  "Diese Zeile steht ganz oben im Programm. Danach kennt Python vor(), links(), rechts(), nimm(), ablegen(), frei() und paket_da(). In den Aufgaben steht die Zeile schon da, lass sie stehen. Mit halle(6, 4) baust du dir eine leere Halle zum Ausprobieren.",
  '''
  from roboter import *
  halle(6, 4)
  for i in range(3):
      vor()
  print(frei())
  ''',
  "In jedem Programm, das den Lagerroboter steuert.",
  [("Fahren, bis die Wand kommt", 'from roboter import *\nhalle(6, 4)\nwhile frei():\n    vor()\nprint("Wand erreicht")'),
   ("Einmal abbiegen", 'from roboter import *\nhalle(6, 4)\nvor()\nrechts()\nvor()\nprint(frei())')],
  [("Zeile mit import vergessen", 'vor()'),
   ("Gegen die Wand gefahren", 'from roboter import *\nhalle(3, 1)\nfor i in range(5):\n    vor()',
    "RoboterFehler: Vor dem Roboter ist die Wand. Er steht in Spalte 3, Reihe 1.", False)],
  ["for", "while"],
  bez=["from"], lauff=False)

E("for-text", "for zeichen in text", "Schleifen", "V11", "kopf",
  "Geht einen Text Zeichen für Zeichen durch.",
  "for zeichen in text:\n    anweisungen",
  "Die Schleifenvariable bekommt nacheinander jedes Zeichen des Textes, auch Leerzeichen und Ziffern. Die Schleife läuft so oft, wie der Text Zeichen hat.",
  '''
  wort = "HALLO"
  for zeichen in wort:
      print(zeichen)
  ''',
  "Wenn du in einem Text etwas zählen oder jedes Zeichen verändern willst.",
  [("Ein Zeichen zählen", 'anzahl = 0\nfor zeichen in "ANANAS":\n    if zeichen == "A":\n        anzahl = anzahl + 1\nprint(anzahl)'),
   ("Neuen Text aufbauen", 'neu = ""\nfor zeichen in "OTTO":\n    neu = neu + zeichen + "."\nprint(neu)')],
  [("Doppelpunkt vergessen", 'for zeichen in "AB"\n    print(zeichen)'),
   ("Einrückung vergessen", 'for zeichen in "AB":\nprint(zeichen)')],
  ["for", "ord-chr", "str-text"],
  bez=["for zeichen in"])
