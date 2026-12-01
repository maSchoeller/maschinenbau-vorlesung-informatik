unten = 1
oben = 100
versuche = 0
while True:
    mitte = int((unten + oben) / 2)
    versuche += 1
    a = input("Tipp " + str(mitte) + ": größer, kleiner oder richtig? ")
    if a == "richtig":
        break
    if a == "größer":
        unten = mitte + 1
    else:
        oben = mitte - 1
print("Deine Zahl habe ich nach", versuche, "Versuchen gefunden")
