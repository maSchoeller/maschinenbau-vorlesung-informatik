def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)

geheim = "HPC OLD WTPDE VLYY ACZRCLXXTPCPY"

# 1. Probier die Schlüssel 1 bis 25
#    und gib jede Fassung aus.

# 2. Welche kannst du lesen?
#    Trag den Schlüssel ein.
gefunden = 0
