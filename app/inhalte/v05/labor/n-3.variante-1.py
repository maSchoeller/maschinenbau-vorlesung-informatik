ziel = float(input("Meter: "))
dicke = 0.0001
mal = 0
while dicke < ziel:
    dicke = dicke * 2
    mal = mal + 1
print("So oft musst du falten:", mal)
