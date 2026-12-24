def ist_gerade(zahl):
    return zahl % 2 == 0

n = int(input())
anzahl = 0
for i in range(1, n + 1):
    if ist_gerade(i):
        anzahl = anzahl + 1
print(f"Es sind {anzahl} gerade Zahlen")
