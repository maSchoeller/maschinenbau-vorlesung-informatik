# Fehler: min und max statt eigener Merker
n = int(input("Wie viele Tage? "))
werte = []
for i in range(n):
    werte.append(int(input("Temperatur: ")))
print(f"Kleinste: {min(werte)}")
print(f"Größte: {max(werte)}")
