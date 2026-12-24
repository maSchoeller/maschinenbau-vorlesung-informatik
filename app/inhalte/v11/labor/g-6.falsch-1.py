text = input("Text: ")
neu = ""
for z in text:
    if z == "A" or z == "E" or z == "I" or z == "O" or z == "U":
        neu = neu + z + "LEW"
    else:
        neu = neu + z
print(neu)
