geld = int(input("Budget: "))
treffer = 0
personen = -1
for e in range(1, 6):
    for k in range(6):
        if 9 * e + 4 * k <= geld:
            treffer = treffer + 1
            print(e, "Erw.", k, "Kind")
            if e + k > personen:
                personen = e + k
                be = e
                bk = k
print("Möglichkeiten", treffer)
if treffer > 0:
    print("Die meisten Personen:", be, "Erwachsene und", bk, "Kinder")
