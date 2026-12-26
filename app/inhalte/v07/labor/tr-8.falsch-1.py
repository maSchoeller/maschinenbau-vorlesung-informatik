# Fehler: <= statt <, mit 6 frei und mit 18 noch Jugend
def eintritt(alter):
    if alter <= 6:
        return 0
    elif alter <= 18:
        return 3
    else:
        return 8

personen = int(input("Wie viele Personen? "))
summe = 0
for i in range(personen):
    summe = summe + eintritt(int(input("Alter: ")))
print(f"Personen: {personen}, zu zahlen: {summe} Euro")
