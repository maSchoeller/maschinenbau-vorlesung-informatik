versuche = 1
pin = int(input("PIN: "))
while pin != 4711 and versuche < 3:
    versuche = versuche + 1
    pin = int(input("Falsch. PIN: "))
if pin == 4711:
    print("Zugang")
else:
    print("Gesperrt")
