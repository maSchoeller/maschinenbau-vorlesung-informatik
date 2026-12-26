def verschiebe(zeichen, schluessel):
    ergebnis = " "
    if zeichen != " ":
        ergebnis = chr((ord(zeichen) - ord("A") + schluessel) % 26 + ord("A"))
    return ergebnis


text = input("Deine Nachricht: ")
schluessel = int(input("Dein Schlüssel: "))
neu = ""
for zeichen in text:
    neu = neu + verschiebe(zeichen, schluessel)
print("Fertig:", neu)
