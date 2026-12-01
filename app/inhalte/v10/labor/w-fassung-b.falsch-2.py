# Fehler: Hinweise stimmen, aber der Treffer wird nicht mitgezählt (Versuche um 1 zu klein)
import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

geheim = random.randint(1, 100)
geraten = int(input("Dein Tipp (1 bis 100): "))
versuche = 0
while geraten != geheim:
    print(hinweis(geraten, geheim))
    versuche = versuche + 1
    geraten = int(input("Dein Tipp (1 bis 100): "))
print("Richtig!")
print(f"Versuche: {versuche}")
