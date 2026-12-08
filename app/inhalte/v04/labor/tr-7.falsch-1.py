versuche = 1
pin = int(input("PIN: "))
# Fehler: and fehlt, die Schleife fragt weiter, bis die PIN stimmt
while pin != 4711:
    versuche = versuche + 1
    pin = int(input("Falsch. PIN: "))
if versuche <= 3:
    print("Zugang")
else:
    print("Gesperrt")
