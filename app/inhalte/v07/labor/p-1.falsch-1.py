# Fehler: Durchmesser wie einen Radius benutzt
def masse(d, l):
    volumen_cm3 = 3.1416 * d * d * l / 1000
    return volumen_cm3 * 7.85 / 1000

stueck = int(input("Stückzahl: "))
d = float(input("Durchmesser in mm: "))
l = float(input("Länge in mm: "))
gesamt = stueck * masse(d, l)
print(f"Stahl: {gesamt:.2f} kg, Material: {gesamt * 2.4:.2f} Euro")
