import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Nicht richtig, zu klein"
    elif geraten > geheim:
        return "Nicht richtig, zu groß"
    return "Richtig!"

geheim = random.randint(1, 100)
geraten = 0
versuche = 0
while geraten != geheim:
    geraten = int(input("Dein Tipp (1 bis 100): "))
    versuche = versuche + 1
    print(hinweis(geraten, geheim))
print(f"Versuche: {versuche}")
