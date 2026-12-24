def stunden_bis_ueberlauf(bits):
    werte = 2 ** bits
    return werte / 60 / 60

n = int(input())
print("Überlauf nach Stunden:", round(stunden_bis_ueberlauf(n), 1))
