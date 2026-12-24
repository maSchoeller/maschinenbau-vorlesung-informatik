def rabatt_satz(betrag):
    satz = 0
    if betrag >= 50:
        satz = 5
    if betrag >= 100:
        satz = 10
    return satz

betrag = float(input("Betrag: "))
satz = rabatt_satz(betrag)
rest = betrag - betrag * satz / 100
print(f"Du bekommst {satz} Prozent Rabatt")
print(f"Zu zahlen: {rest * 1.1:.2f}")
