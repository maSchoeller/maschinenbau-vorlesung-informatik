wort = input("Text: ")
gesucht = input("Buchstabe: ")
n = 0
for z in wort:
    if gesucht == z:
        n += 1
print("Gefunden:", n)
