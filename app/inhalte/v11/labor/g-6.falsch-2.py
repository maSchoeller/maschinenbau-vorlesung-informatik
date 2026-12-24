text = input("Text: ")
neu = ""
for z in text:
    if z == "A":
        neu = neu + z + "LEW" + z
    else:
        neu = neu + z
print(neu)
