n = int(input("Wie viele Werte? "))
grenze = float(input("Grenze: "))
summe = 0
for i in range(1, n + 1):
    wert = float(input(f"Wert {i}: "))
    # Fehler: Werte addiert statt gezählt
    if wert > grenze:
        summe = summe + wert
print("Darüber:", summe)
