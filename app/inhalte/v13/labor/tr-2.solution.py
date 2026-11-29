def anzahl_ueber(werte, grenze):
    anzahl = 0
    for w in werte:
        if w > grenze:
            anzahl = anzahl + 1
    return anzahl
