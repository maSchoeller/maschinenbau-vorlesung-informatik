n = int(input("Wie viele Werte? "))
grenze = float(input("Grenze: "))
for i in range(1, n + 1):
    # Fehler: der Zähler beginnt in jeder Runde neu
    anzahl = 0
    wert = float(input(f"Wert {i}: "))
    if wert > grenze:
        anzahl = anzahl + 1
print("Darüber:", anzahl)
