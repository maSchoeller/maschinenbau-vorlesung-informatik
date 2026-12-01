# Fehler: und statt oder, nur Vielfache von 15 sind Buzz
def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

grenze = int(input("Bis zu welcher Zahl? "))
anzahl = 0
for zahl in range(1, grenze + 1):
    if ist_teilbar(zahl, 3) and ist_teilbar(zahl, 5):
        print("Buzz")
        anzahl = anzahl + 1
    else:
        print(zahl)
print("Buzz:", anzahl)
