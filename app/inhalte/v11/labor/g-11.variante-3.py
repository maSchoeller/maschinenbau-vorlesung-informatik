def verschiebe(zeichen, schluessel):
    if schluessel < 0:
        schluessel = schluessel + 26
    for i in range(schluessel):
        if zeichen == "Z":
            zeichen = "A"
        else:
            zeichen = chr(ord(zeichen) + 1)
    return zeichen


text = input("Text: ")
schluessel = int(input("Schlüssel: "))

geheim = ""
for zeichen in text:
    if zeichen == " ":
        geheim = geheim + " "
    else:
        geheim = geheim + verschiebe(zeichen, schluessel)
print("Verschlüsselt: " + geheim + ".")
