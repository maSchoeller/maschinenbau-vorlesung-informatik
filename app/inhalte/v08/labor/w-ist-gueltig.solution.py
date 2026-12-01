# Prüfziffer prüfen: pruefziffer steht schon da, ist_gueltig schreibst du.
def pruefziffer(a, b, c, d):
    summe = a + 3 * b + c + 3 * d
    return (10 - summe % 10) % 10

def ist_gueltig(a, b, c, d, p):
    if pruefziffer(a, b, c, d) == p:
        antwort = True
    else:
        antwort = False
    return antwort

print(ist_gueltig(1, 2, 3, 4, 8))
print(ist_gueltig(2, 1, 3, 4, 8))
