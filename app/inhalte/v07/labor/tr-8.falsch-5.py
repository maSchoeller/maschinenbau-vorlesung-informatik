# Fehler: Ausgabe eingerückt, sie erscheint nach jeder Person
def eintritt(alter):
    if alter < 6:
        preis = 0
    elif alter < 18:
        preis = 3
    else:
        preis = 8
    return preis

personen = int(input("Wie viele Personen? "))
summe = 0
for i in range(1, personen + 1):
    alter = int(input(f"Alter Person {i}: "))
    summe = summe + eintritt(alter)
    print(f"Personen: {personen}, zu zahlen: {summe} Euro")
