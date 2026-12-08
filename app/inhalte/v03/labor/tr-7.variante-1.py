n = int(input("Stückzahl: "))
p = float(input("Preis je Schraube in Euro: "))
if n >= 500:
    rabatt = 10
elif n >= 100:
    rabatt = 5
else:
    rabatt = 0
gesamt = n * p * (100 - rabatt) / 100
print(f"Gesamt: {gesamt:.2f} Euro")
