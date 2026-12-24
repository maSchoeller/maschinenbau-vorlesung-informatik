import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Der Tresor bleibt zu: zu klein"
    elif geraten > geheim:
        return "Der Tresor bleibt zu: zu groß"
    return "Richtig, er ist offen!"

def spiel():
    geheim = random.randint(1, 100)
    tipp = 0
    versuche = 0
    while tipp != geheim and versuche < 10:
        tipp = int(input("Welche Zahl? "))
        versuche = versuche + 1
        print(hinweis(tipp, geheim))
    return versuche

weiter = "ja"
while weiter == "ja":
    print("Versuche:", spiel())
    weiter = input("Noch einmal? (ja/nein) ")
