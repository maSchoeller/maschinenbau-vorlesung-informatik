anzahl = int(input("Anzahl: "))
limit = float(input("Limit: "))
drueber = 0
for tag in range(anzahl):
    x = float(input("Wert: "))
    if x > limit:
        drueber = drueber + 1
print(f"{drueber} Werte liegen über der Grenze")
