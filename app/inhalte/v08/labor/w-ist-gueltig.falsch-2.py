def pruefziffer(a, b, c, d):
    summe = a + 3 * b + c + 3 * d
    return (10 - summe % 10) % 10

def ist_gueltig(a, b, c, d, p):
    print(pruefziffer(a, b, c, d) == p)

print(ist_gueltig(1, 2, 3, 4, 8))
