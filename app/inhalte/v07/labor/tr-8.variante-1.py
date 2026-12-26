def eintritt(alter):
    preis = 8
    if alter < 18:
        preis = 3
    if alter < 6:
        preis = 0
    return preis

n = int(input("Personen: "))
gesamt = 0
for k in range(n):
    gesamt = gesamt + eintritt(int(input("Alter: ")))
print(f"{n} Personen zahlen {gesamt:.2f} Euro")
