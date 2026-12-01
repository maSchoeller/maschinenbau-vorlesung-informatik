import random

def hinweis(geraten, geheim):
    if geraten == geheim:
        return "Treffer!"
    if geraten < geheim:
        return "Zu niedrig, rate höher."
    return "Zu hoch, rate tiefer."

def spiel():
    geheim = random.randint(1, 100)
    geraten = 0
    zaehler = 0
    while geraten != geheim and zaehler < 7:
        geraten = int(input("Dein Tipp (1 bis 100): "))
        zaehler += 1
        print(hinweis(geraten, geheim))
    if geraten == geheim:
        print("Geschafft! Du hast", zaehler, "Versuche gebraucht.")
    else:
        print("Leider verloren. Gesucht war", geheim)

while True:
    spiel()
    antwort = input("Noch einmal? (ja/nein) ")
    if antwort != "ja":
        break
