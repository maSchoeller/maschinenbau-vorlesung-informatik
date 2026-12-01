def einsen(n):
    anzahl = 0
    while n > 0:
        if n % 2 == 1:
            anzahl = anzahl + 1
        n = int(n / 2)
    return anzahl
