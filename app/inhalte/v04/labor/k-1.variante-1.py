hoelzer = 12
spieler = 1
zuege = 0
while hoelzer > 0:
    n = int(input(f"Spieler {spieler} ist dran: "))
    while n < 1 or n > 3 or n > hoelzer:
        n = int(input("Das geht nicht, nochmal: "))
    hoelzer -= n
    zuege += 1
    if hoelzer > 0:
        spieler = 3 - spieler
print(f"Spiel nach {zuege} Zügen vorbei.")
print(f"Verloren hat Spieler {spieler}, er hat das letzte Holz genommen.")
