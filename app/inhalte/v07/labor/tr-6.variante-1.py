def jahreskosten(kwh, preis, grundgebuehr):
    kosten = grundgebuehr + preis * kwh
    return round(kosten, 2)

verbrauch = int(input("kWh: "))
a = jahreskosten(verbrauch, float(input("Preis A: ")), float(input("Grund A: ")))
b = jahreskosten(verbrauch, float(input("Preis B: ")), float(input("Grund B: ")))
print(f"A kostet {a:.2f} Euro im Jahr")
print(f"B kostet {b:.2f} Euro im Jahr")
if a == b:
    print("Beide sind gleich teuer")
elif a < b:
    print("Tarif A ist günstiger")
else:
    print("Tarif B ist günstiger")
