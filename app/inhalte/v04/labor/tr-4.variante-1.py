fehlversuche = 0
druck = int(input("Hydraulikdruck in bar: "))
while druck < 150 or druck > 210:
    fehlversuche += 1
    druck = int(input("Nicht erlaubt, nochmal: "))
print("Prüfung bestanden.")
print(f"Druck ok ({druck} bar), Fehlversuche: {fehlversuche}")
