def glatt(werte):
    ergebnis = []
    for i in range(len(werte) - 2):
        mittel = (werte[i] + werte[i + 1] + werte[i + 2]) / 3
        ergebnis.append(round(mittel, 2))
    return ergebnis
