# Fehler: masse gibt Gramm zurück
def masse(d, l):
    volumen_cm3 = 3.1416 * d * d / 4 * l / 1000
    return volumen_cm3 * 7.85

stueck = int(input("Stückzahl: "))
d = float(input("Durchmesser in mm: "))
l = float(input("Länge in mm: "))
gesamt = stueck * masse(d, l) / 1000
kosten = gesamt * 2.4
print(f"Stahl: {gesamt:.2f} kg, Material: {kosten:.2f} Euro")
