def eintritt(alter):
    preis = 8
    if alter < 18:
        preis = 3
    if alter < 6:
        preis = 0
    return preis

def mit_rabatt(betrag, anzahl):
    if anzahl >= 10:
        return betrag - betrag * 10 / 100
    return betrag

n = int(input("Personen: "))
gesamt = 0
for k in range(n):
    gesamt = gesamt + eintritt(int(input("Alter: ")))
print(f"{n} Personen zahlen {mit_rabatt(gesamt, n):.2f} Euro")
