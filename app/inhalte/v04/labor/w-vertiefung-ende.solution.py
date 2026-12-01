# Dosenwerfen: Jeder Wurf gibt 5 Punkte. Das Spiel endet, wenn die Würfe
# aufgebraucht sind oder das Ziel erreicht ist.
wuerfe = int(input("Würfe: "))
ziel = int(input("Zielpunkte: "))
punkte = 0
while wuerfe > 0 and punkte < ziel:
    punkte = punkte + 5
    wuerfe = wuerfe - 1
print(f"Punkte: {punkte}, Würfe übrig: {wuerfe}")
