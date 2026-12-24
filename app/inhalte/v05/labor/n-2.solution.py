n = int(input("Wie viele Werte? "))
grenze = float(input("Grenze: "))
anzahl = 0
for i in range(1, n + 1):
    wert = float(input(f"Wert {i}: "))
    if wert > grenze:
        anzahl = anzahl + 1
print("Darüber:", anzahl)
