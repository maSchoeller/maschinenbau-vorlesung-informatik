anzahl = int(input("Wie viele Würfe? "))
ziel = int(input("Welches Ziel? "))
summe = 0
rest = anzahl
while rest > 0:
    if summe >= ziel:
        break
    summe += 5
    rest -= 1
print("Am Ende: " + str(rest) + " Würfe übrig, " + str(summe) + " Punkte erreicht")
