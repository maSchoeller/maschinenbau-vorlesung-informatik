tage = int(input("Wie viele Tage? "))
werte = []
for i in range(tage):
    werte.append(int(input("Temperatur: ")))
tiefste = werte[0]
hoechste = werte[0]
for w in werte:
    if w < tiefste:
        tiefste = w
    if w > hoechste:
        hoechste = w
print("Die tiefste Temperatur war", tiefste, "Grad.")
print("Die höchste Temperatur war", hoechste, "Grad.")
