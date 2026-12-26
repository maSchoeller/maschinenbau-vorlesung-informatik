# Fehler: keine Funktion, alles im Hauptprogramm
stueck = int(input("Stückzahl: "))
d = float(input("Durchmesser in mm: "))
l = float(input("Länge in mm: "))
gesamt = stueck * 3.1416 * d * d / 4 * l / 1000 * 7.85 / 1000
print(f"Stahl: {gesamt:.2f} kg, Material: {gesamt * 2.4:.2f} Euro")
