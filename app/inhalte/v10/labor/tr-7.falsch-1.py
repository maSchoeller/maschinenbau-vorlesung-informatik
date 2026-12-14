def abheben(kontostand, betrag):
    # Fehler: < statt <=, der ganze Stand lässt sich nicht abheben
    if betrag < kontostand:
        return kontostand - betrag
    return kontostand

stand = 0
buchungen = 0
befehl = input("Befehl: ")
while befehl != "ende":
    betrag = int(input("Betrag: "))
    if befehl == "einzahlen":
        stand = stand + betrag
        buchungen = buchungen + 1
    elif befehl == "abheben":
        neu = abheben(stand, betrag)
        if neu == stand:
            print("Nicht genug Geld")
        else:
            stand = neu
            buchungen = buchungen + 1
    befehl = input("Befehl: ")
print(f"Kontostand: {stand} Euro, Buchungen: {buchungen}")
