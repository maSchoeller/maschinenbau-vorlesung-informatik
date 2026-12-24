text = input()
suche = input()
for zeichen in text:
    anzahl = 0
    if zeichen == suche:
        anzahl = anzahl + 1
print(anzahl)
