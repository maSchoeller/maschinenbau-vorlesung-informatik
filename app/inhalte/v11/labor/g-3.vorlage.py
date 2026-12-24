def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

geheim = "HPC OLD WTPDE VLYY "
geheim = geheim + "ACZRCLXXTPCPY"

# 1. Gib alle 25 Fassungen aus.

# 2. Trag den passenden
#    Schlüssel ein.
gefunden = 0
