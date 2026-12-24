# Fehler: print steht in der Schleife
text = input("Bits: ")
schluessel = input("Schlüssel: ")

geheim = ""
stelle = 0
for bit in text:
    stelle = stelle + 1
    nummer = 0
    for s in schluessel:
        nummer = nummer + 1
        if nummer == stelle:
            if bit == s:
                geheim = geheim + "0"
            else:
                geheim = geheim + "1"
    print(geheim)
