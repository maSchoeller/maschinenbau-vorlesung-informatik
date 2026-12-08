fehler = 0
pin = int(input("PIN eingeben: "))
while pin != 4711 and fehler < 2:
    fehler = fehler + 1
    pin = int(input("PIN falsch, nochmal: "))
if pin != 4711:
    print("Karte gesperrt")
else:
    print("Zugang gewährt")
