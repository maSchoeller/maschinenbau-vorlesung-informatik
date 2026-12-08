versuche = 1
pin = int(input("PIN: "))
while pin != 4711 and versuche < 3:
    versuche = versuche + 1
    pin = int(input("Falsch. PIN: "))
# Fehler: Entschieden wird nach der Zahl der Versuche statt nach der PIN
if versuche < 3:
    print("Zugang")
else:
    print("Gesperrt")
