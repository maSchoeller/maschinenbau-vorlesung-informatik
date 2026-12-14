def abheben(kontostand, betrag):
    if betrag <= kontostand:
        return kontostand - betrag
    else:
        return kontostand

stand = 0
buchungen = 0
befehl = input("Befehl (einzahlen, abheben, ende): ")
while befehl != "ende":
    betrag = int(input("Betrag in Euro: "))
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
    befehl = input("Befehl (einzahlen, abheben, ende): ")
print(f"Kontostand: {stand} Euro, Buchungen: {buchungen}")
