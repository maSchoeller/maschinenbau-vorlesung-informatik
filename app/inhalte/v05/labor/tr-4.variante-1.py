anzahl = int(input())
schlecht = 0
print("Prüfung läuft")
for nr in range(anzahl):
    laenge = int(input())
    if not (98 <= laenge <= 102):
        schlecht += 1
print(f"Ausschuss = {schlecht} von {anzahl} Bolzen!")
