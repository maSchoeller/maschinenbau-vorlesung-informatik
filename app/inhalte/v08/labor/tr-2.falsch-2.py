def ist_gerade(zahl):
    return zahl % 2 == 1

n = int(input("Bis wohin? "))
anzahl = 0
for i in range(1, n + 1):
    if ist_gerade(i):
        anzahl = anzahl + 1
print("Gerade Zahlen:", anzahl)
