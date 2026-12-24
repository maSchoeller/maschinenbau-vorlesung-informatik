# pruefziffer steht schon da,
# ist_gueltig schreibst du.
def pruefziffer(a, b, c, d):
    summe = a + 3 * b + c + 3 * d
    return (10 - summe % 10) % 10

# Schreib hier nach dem Plan
# ist_gueltig(a, b, c, d, p).
# Probe:
# ist_gueltig(1, 2, 3, 4, 8)
# ergibt True,
# ist_gueltig(2, 1, 3, 4, 8)
# ergibt False.
