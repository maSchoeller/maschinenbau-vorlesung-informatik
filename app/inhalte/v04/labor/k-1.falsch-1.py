hoelzer = 12
spieler = 1
while hoelzer > 0:
    nimm = int(input(f"Spieler {spieler}, wie viele Hölzer (1 bis 3)? "))
    # Fehler: es wird nur auf 1 bis 3 geprüft, nicht auf die Zahl der Hölzer, die noch da sind
    while nimm < 1 or nimm > 3:
        nimm = int(input("Ungültig. Nochmal (1 bis 3): "))
    hoelzer = hoelzer - nimm
    spieler = 3 - spieler
print(f"Spieler {3 - spieler} nimmt das letzte Holz und verliert")
