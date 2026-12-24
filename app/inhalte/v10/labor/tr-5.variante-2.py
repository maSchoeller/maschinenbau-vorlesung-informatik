import random
aufgaben = 0
falsch = 0
weiter = "ja"
while weiter == "ja":
    a = random.randint(1,10)
    b = random.randint(1,10)
    antwort = 0
    while antwort != a + b:
        antwort = int(input(str(a) + " + " + str(b) + " = "))
        if antwort != a + b:
            falsch = falsch + 1
            print("Leider falsch")
    print("Richtig!")
    aufgaben = aufgaben + 1
    weiter = input("Noch einmal? (ja/nein) ")
print("Aufgaben:", aufgaben)
print("Fehler:", falsch)
