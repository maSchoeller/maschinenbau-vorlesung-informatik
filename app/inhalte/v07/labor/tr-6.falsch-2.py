def jahreskosten(kwh, preis, grundgebuehr):
    # Fehler: Die Grundgebühr fehlt
    return kwh * preis

kwh = int(input("Verbrauch in kWh: "))
preis_a = float(input("Tarif A, Preis je kWh in Euro: "))
grund_a = float(input("Tarif A, Grundgebühr in Euro: "))
preis_b = float(input("Tarif B, Preis je kWh in Euro: "))
grund_b = float(input("Tarif B, Grundgebühr in Euro: "))
a = round(jahreskosten(kwh, preis_a, grund_a), 2)
b = round(jahreskosten(kwh, preis_b, grund_b), 2)
print(f"Tarif A: {a:.2f} Euro")
print(f"Tarif B: {b:.2f} Euro")
if a < b:
    print("A ist günstiger")
elif b < a:
    print("B ist günstiger")
else:
    print("Gleich teuer")
