stand = 0
buchungen = 0
befehl = input("Befehl: ")
while befehl != "ende":
    betrag = int(input("Betrag: "))
    if befehl == "einzahlen":
        stand = stand + betrag
        buchungen = buchungen + 1
    else:
        # Fehler: ohne Prüfung darf man überziehen
        stand = stand - betrag
        buchungen = buchungen + 1
    befehl = input("Befehl: ")
print(f"Kontostand: {stand} Euro, Buchungen: {buchungen}")
