def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

jahr = int(input("Jahr: "))
if ist_teilbar(jahr, 4) and not ist_teilbar(jahr, 100):
    print(jahr, "ist ein Schaltjahr")
else:
    print(jahr, "ist kein Schaltjahr")
