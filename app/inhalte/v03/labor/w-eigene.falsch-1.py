wert = float(input("Bestellwert in Euro: "))
km = float(input("Entfernung in km: "))
# Fehler: or statt and
if wert >= 20 or km <= 5:
    print("Lieferung gratis")
else:
    print("Lieferung 3 Euro")
