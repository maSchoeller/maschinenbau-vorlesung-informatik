# typischer Denkfehler: der Bestwert wird immer durch das letzte Ergebnis ersetzt
import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

def spiel():
    geheim = random.randint(1, 100)
    geraten = 0
    versuche = 0
    while geraten != geheim and versuche < 7:
        geraten = int(input("Dein Tipp (1 bis 100): "))
        versuche = versuche + 1
        print(hinweis(geraten, geheim))
    if geraten == geheim:
        print(f"Gewonnen! Versuche: {versuche}")
    else:
        print(f"Verloren, die Zahl war {geheim}")
    return versuche

bestwert = 1000
weiter = "ja"
while weiter == "ja":
    anzahl = spiel()
    if True:
        bestwert = anzahl
    print("Bestwert:", bestwert)
    weiter = input("Noch einmal? (ja/nein) ")
