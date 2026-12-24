text = input()
buchstabe = input()
for zeichen in text:
    anzahl = 0
    if zeichen == buchstabe:
        anzahl = anzahl + 1
print(anzahl)
