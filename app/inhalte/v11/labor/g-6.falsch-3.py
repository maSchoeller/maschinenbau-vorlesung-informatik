# Fehler: print steht in der Schleife
text = input("Text: ")
neu = ""
for z in text:
    if z == "A" or z == "E" or z == "I":
        neu = neu + z + "LEW" + z
    elif z == "O" or z == "U":
        neu = neu + z + "LEW" + z
    else:
        neu = neu + z
    print(neu)
