def eintritt(alter):
    if alter >= 18:
        return 8
    if alter >= 6:
        return 3
    return 0

anzahl = int(input("Wie viele? "))
kasse = 0
i = 0
while i < anzahl:
    i = i + 1
    jahre = int(input("Alter: "))
    kasse = eintritt(jahre) + kasse
print("Anzahl der Personen:", anzahl)
print("Summe in Euro:", kasse)
