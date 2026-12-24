# Fehler: print steht in der Schleife
def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

geheim = "HPC OLD WTPDE VLYY ACZRCLXXTPCPY"

# Den Schlüssel liest du in der Ausgabe ab. Damit hier
# keiner steht, zählt das Programm häufige Buchstaben.
beste = 0
gefunden = 0
for s in range(1, 26):
    klar = ""
    treffer = 0
    for zeichen in geheim:
        if zeichen == " ":
            klar = klar + " "
        else:
            neu = verschiebe(zeichen, -s)
            klar = klar + neu
            if neu == "E" or neu == "N":
                treffer = treffer + 1
            elif neu == "I" or neu == "R":
                treffer = treffer + 1
        print(s, klar)
    if treffer > beste:
        beste = treffer
        gefunden = s
