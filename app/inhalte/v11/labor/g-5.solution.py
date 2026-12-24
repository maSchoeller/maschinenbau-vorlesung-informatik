text = input()
suche = input()
anzahl = 0
for zeichen in text:
    if zeichen == suche:
        anzahl = anzahl + 1
print(anzahl)
