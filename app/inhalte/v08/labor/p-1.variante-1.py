def pruefziffer(a, b, c, d):
    summe = a + 3 * b + c + 3 * d
    return (10 - summe % 10) % 10

def ist_gueltig(a, b, c, d, p):
    return pruefziffer(a, b, c, d) == p

a = int(input())
b = int(input())
c = int(input())
d = int(input())
p = int(input())
if ist_gueltig(a, b, c, d, p) == True:
    print("Alles in Ordnung: GÜLTIG!")
else:
    print("Achtung, die Nummer ist nicht gültig.")
