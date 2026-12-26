# Fehler: Maße mit int gelesen, 62.5 mm geht nicht
def masse(d, l):
    volumen_cm3 = 3.1416 * d * d / 4 * l / 1000
    return volumen_cm3 * 7.85 / 1000

stueck = int(input("Stückzahl: "))
d = int(input("Durchmesser in mm: "))
l = int(input("Länge in mm: "))
gesamt = stueck * masse(d, l)
kosten = gesamt * 2.4
print(f"Stahl: {gesamt:.2f} kg, Material: {kosten:.2f} Euro")
