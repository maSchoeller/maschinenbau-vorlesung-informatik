def verschiebe(zeichen, schluessel):
    nummer = ord(zeichen) - 65
    neu = (nummer + schluessel) % 26
    return chr(neu + 65)


# Frag nach v oder e,
# nach dem Text und dem Schlüssel.
