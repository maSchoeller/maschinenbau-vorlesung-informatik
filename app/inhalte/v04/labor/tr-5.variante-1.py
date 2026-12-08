erster = float(input("Preis in Euro (0 = Ende): "))
gesamt = 0
groesster = erster
p = erster
while p != 0:
    gesamt = gesamt + p
    if p > groesster:
        groesster = p
    p = float(input("Weiter: "))
print(f"Gesamt {gesamt:.2f} Euro, teuerster Artikel {groesster:.2f} Euro")
