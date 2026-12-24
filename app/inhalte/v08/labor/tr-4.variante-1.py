def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

j = int(input())
if ist_teilbar(j, 400) or (ist_teilbar(j, 4) and not ist_teilbar(j, 100)):
    print("Ja,", j, "ist ein Schaltjahr.")
else:
    print("Nein,", j, "ist kein Schaltjahr.")
