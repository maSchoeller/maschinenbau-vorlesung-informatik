# Fehler: Summe wird in jedem Durchlauf neu auf 0 gesetzt
def eintritt(alter):
    if alter < 6:
        return 0
    elif alter < 18:
        return 3
    else:
        return 8

personen = int(input("Wie viele Personen? "))
for i in range(personen):
    summe = 0
    summe = summe + eintritt(int(input("Alter: ")))
print(f"Personen: {personen}, zu zahlen: {summe} Euro")
