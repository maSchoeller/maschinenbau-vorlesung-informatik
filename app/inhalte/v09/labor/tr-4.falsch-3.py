# Fehler: gar nicht zerlegt, die Funktion fehlt
betrag = float(input("Euro: "))
if betrag >= 100:
    satz = 10
elif betrag >= 50:
    satz = 5
else:
    satz = 0
abzug = betrag * satz / 100
neu = betrag - abzug
trinkgeld = neu * 0.1
gesamt = neu + trinkgeld
print(f"Rabatt: {satz} %")
print(f"Gesamt: {gesamt:.2f}")
