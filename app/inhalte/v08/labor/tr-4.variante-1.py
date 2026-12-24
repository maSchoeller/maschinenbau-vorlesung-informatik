def ist_teilbar(zahl, teiler):
    return zahl % teiler == 0

def ist_schaltjahr(j):
    return ist_teilbar(j, 400) or (ist_teilbar(j, 4) and not ist_teilbar(j, 100))

j = int(input())
if ist_schaltjahr(j):
    print("Ja,", j, "ist ein Schaltjahr.")
else:
    print("Nein,", j, "ist nicht ein Schaltjahr.")
