hoehe = float(input("Höhe in Metern: "))
dicke = 0.1
# Fehler: der Zähler beginnt bei 1
faltungen = 1
while dicke < hoehe * 1000:
    dicke = dicke * 2
    faltungen = faltungen + 1
print(f"{faltungen} Mal falten")
