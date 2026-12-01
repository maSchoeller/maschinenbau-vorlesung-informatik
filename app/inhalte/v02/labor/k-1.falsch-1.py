vorsprung = float(input("Vorsprung von Anna in Metern: "))
anna = float(input("Tempo von Anna in m/s: "))
ben = float(input("Tempo von Ben in m/s: "))
# Fehler: der Schnellere gewinnt immer, der Vorsprung zählt nur beim Abstand nicht
if ben > anna:
    print(f"Ben gewinnt, {100 / anna - 100 / ben:.2f} Sekunden vor Anna")
else:
    print(f"Anna gewinnt, {100 / ben - 100 / anna:.2f} Sekunden vor Ben")
