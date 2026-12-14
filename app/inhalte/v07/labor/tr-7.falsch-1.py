def eintritt(alter):
    if alter < 6:
        return 0
    elif alter < 18:
        return 3
    else:
        return 8

personen = int(input("Wie viele Personen? "))
summe = 0
for i in range(1, personen + 1):
    alter = int(input(f"Alter Person {i}: "))
    summe = summe + eintritt(alter)
# Fehler: > statt >=, die Gruppe von 10 bekommt keinen Rabatt
if personen > 10:
    summe = summe * 0.9
print(f"Personen: {personen}, zu zahlen: {summe:.2f} Euro")
