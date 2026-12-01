# Fehler: or statt and, das Spiel läuft weiter, bis beides erledigt ist
wuerfe = int(input("Würfe: "))
ziel = int(input("Zielpunkte: "))
punkte = 0
while wuerfe > 0 or punkte < ziel:
    if wuerfe == 0:
        break
    punkte = punkte + 5
    wuerfe = wuerfe - 1
print(f"Punkte: {punkte}, Würfe übrig: {wuerfe}")
