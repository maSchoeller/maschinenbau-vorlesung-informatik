import random

def antwort(zahl):
    text = "Der Hund hat die Hausaufgabe gefressen."
    if zahl == 2:
        text = "Mein Wecker war krank."
    if zahl == 3:
        text = "Der Bus kam zu früh."
    return text

mal = int(input("Wie viele Ausreden brauchst du? "))
for nummer in range(1, mal + 1):
    wurf = random.randint(1, 3)
    print(nummer, "-", antwort(wurf))
print("Viel Glück")
