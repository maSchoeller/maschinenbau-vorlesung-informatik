def eintritt(alter):
    if alter < 6:
        return 0
    elif alter < 18:
        return 3
    else:
        return 8

personen = int(input("Wie viele Personen? "))
summe = 0
for i in range(personen):
    preis = eintritt(int(input("Alter: ")))
    print("Person", i + 1, "zahlt", preis, "Euro")
    summe = summe + preis
print("Personen:", personen)
print("Zu zahlen:", summe, "Euro")
