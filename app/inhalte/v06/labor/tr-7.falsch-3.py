# Fehler: Der Stoppwert 5 lässt fünf Erwachsene weg
budget = int(input("Budget in Euro: "))
anzahl = 0
meiste = 0
beste_e = 0
beste_k = 0
for erwachsene in range(1, 5):
    for kinder in range(0, 6):
        kosten = erwachsene * 9 + kinder * 4
        if kosten <= budget:
            print(f"{erwachsene} Erwachsene, {kinder} Kinder: {kosten} Euro")
            anzahl = anzahl + 1
            if erwachsene + kinder > meiste:
                meiste = erwachsene + kinder
                beste_e = erwachsene
                beste_k = kinder
print(f"Möglichkeiten: {anzahl}")
if anzahl > 0:
    print(f"Meiste Personen: {beste_e} Erwachsene, {beste_k} Kinder")
