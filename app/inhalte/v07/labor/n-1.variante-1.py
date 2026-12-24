def preis(schuhe, spiel, spiele):
    if spiele < 10:
        return schuhe + spiel * spiele
    else:
        return (schuhe + spiel * spiele) - (schuhe + spiel * spiele) / 10

a = float(input())
b = float(input())
c = int(input())
print("Das macht", round(preis(a, b, c), 2), "Euro.")
