def abheben(konto, betrag):
    if betrag > konto:
        print("Nicht genug Geld auf dem Konto")
        return konto
    return konto - betrag

konto = 0
anzahl = 0
weiter = "ja"
while weiter == "ja":
    cmd = input("Was? ")
    if cmd == "ende":
        weiter = "nein"
    else:
        wert = int(input("Wie viel? "))
        if cmd == "einzahlen":
            konto = konto + wert
            anzahl = anzahl + 1
        else:
            neu = abheben(konto, wert)
            if neu != konto:
                anzahl = anzahl + 1
            konto = neu
print("Kontostand", konto, "Euro, Buchungen", anzahl)
