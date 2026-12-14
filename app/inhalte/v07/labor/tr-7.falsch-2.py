def eintritt(alter):
    # Fehler: <= statt <, mit 6 frei und mit 18 noch Jugend
    if alter <= 6:
        return 0
    elif alter <= 18:
        return 3
    else:
        return 8

personen = int(input("Wie viele Personen? "))
summe = 0
for i in range(1, personen + 1):
    alter = int(input(f"Alter Person {i}: "))
    summe = summe + eintritt(alter)
if personen >= 10:
    summe = summe * 0.9
print(f"Personen: {personen}, zu zahlen: {summe:.2f} Euro")
