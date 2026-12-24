def ist_gerade(zahl):
    return zahl % 2 == 0

n = int(input("Bis wohin? "))
anzahl = 0
for i in range(1, n):
    if ist_gerade(i):
        anzahl = anzahl + 1
print("Gerade Zahlen:", anzahl)
