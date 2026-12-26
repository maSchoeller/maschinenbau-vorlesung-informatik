name = input()
werte = []
airtime = 0
with open(name) as datei:
    for zeile in datei:
        g = float(zeile)
        werte.append(g)
        if g < 0:
            airtime = airtime + 1
print("Durchschnitt", round(sum(werte) / len(werte), 2), "Maximum", max(werte), "Minimum", min(werte), "Airtime", airtime)
