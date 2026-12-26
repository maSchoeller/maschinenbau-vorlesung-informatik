# Fehler: print statt return, masse gibt nichts zurück
def masse(d, l):
    print(3.1416 * d * d / 4 * l / 1000 * 7.85 / 1000)

stueck = int(input("Stückzahl: "))
d = float(input("Durchmesser in mm: "))
l = float(input("Länge in mm: "))
masse(d, l)
gesamt = stueck * 3.1416 * d * d / 4 * l / 1000 * 7.85 / 1000
print(f"Stahl: {gesamt:.2f} kg, Material: {gesamt * 2.4:.2f} Euro")
