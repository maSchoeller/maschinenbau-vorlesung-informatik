hoehe = float(input("Höhe in Metern: "))
dicke = 0.1
faltungen = 0
# Fehler: Millimeter mit Metern verglichen
while dicke < hoehe:
    dicke = dicke * 2
    faltungen = faltungen + 1
print(f"{faltungen} Mal falten")
