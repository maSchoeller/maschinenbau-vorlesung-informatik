wert = float(input("Bestellwert in Euro: "))
km = float(input("Entfernung in km: "))
print("Deine Bestellung:", wert, "Euro,", km, "km")
if wert >= 20 and km <= 5:
    print("Die Lieferung ist GRATIS!")
else:
    print("Die Lieferung kostet 3 Euro.")
