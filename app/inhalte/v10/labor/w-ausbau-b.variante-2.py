import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

def spiel():
    print("Finde die richtige Zahl, sonst hast du verloren!")
    geheim = random.randint(1,100)
    geraten=0
    versuche=0
    while geraten != geheim and versuche < 7:
        geraten = int(input("Tipp: "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))
    if geraten != geheim:
        print("Verloren! Es war die", geheim)
    else:
        print("Gewonnen mit", versuche, "Tipps")

nochmal = "ja"
while nochmal != "nein":
    spiel()
    nochmal = input("Noch einmal? (ja/nein) ")
print("Bis bald")
