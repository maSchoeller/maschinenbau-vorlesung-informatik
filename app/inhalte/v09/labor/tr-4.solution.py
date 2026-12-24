def rabatt_satz(betrag):
    if betrag >= 100:
        return 10
    elif betrag >= 50:
        return 5
    else:
        return 0

betrag = float(input("Euro: "))
satz = rabatt_satz(betrag)
abzug = betrag * satz / 100
neu = betrag - abzug
trinkgeld = neu * 0.1
gesamt = neu + trinkgeld
print(f"Rabatt: {satz} %")
print(f"Gesamt: {gesamt:.2f}")
