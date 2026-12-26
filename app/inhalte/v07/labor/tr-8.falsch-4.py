# Fehler: keine Funktion
personen = int(input("Wie viele Personen? "))
summe = 0
for i in range(personen):
    alter = int(input("Alter: "))
    if alter >= 18:
        summe = summe + 8
    elif alter >= 6:
        summe = summe + 3
print(f"Personen: {personen}, zu zahlen: {summe} Euro")
