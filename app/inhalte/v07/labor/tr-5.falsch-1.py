def gebuehr(minuten):
    # Fehler: < statt <=, die Grenzen kosten mehr
    if minuten < 30:
        return 0
    elif minuten < 120:
        return 2
    else:
        return 5

autos = int(input("Wie viele Autos? "))
summe = 0
for i in range(1, autos + 1):
    minuten = int(input(f"Minuten Auto {i}: "))
    summe = summe + gebuehr(minuten)
print(f"Tageseinnahme: {summe} Euro")
