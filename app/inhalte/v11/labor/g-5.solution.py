text = input()
buchstabe = input()
anzahl = 0
for zeichen in text:
    if zeichen == buchstabe:
        anzahl = anzahl + 1
print(anzahl)
