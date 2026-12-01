def umkehren(werte):
    n = len(werte)
    for i in range(int(n / 2)):
        merk = werte[i]
        werte[i] = werte[n - 1 - i]
        werte[n - 1 - i] = merk
