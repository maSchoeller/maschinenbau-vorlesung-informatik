# Fehler: jede Verbesserung wird ausgegeben, nicht nur das Ergebnis
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


geheim = input("Geheimtext: ")
beste = 0
gefunden = 0
loesung = ""
for s in range(1, 26):
    klar = ""
    anzahl = 0
    for zeichen in geheim:
        if zeichen != " ":
            zeichen = verschiebe(zeichen, -s)
        klar = klar + zeichen
        if zeichen == "E":
            anzahl = anzahl + 1
    if anzahl > beste:
        beste = anzahl
        gefunden = s
        loesung = klar
        print(gefunden, loesung)
