import random

def hinweis(geraten, geheim):
    if geraten < geheim:
        return "Zu klein"
    elif geraten > geheim:
        return "Zu groß"
    else:
        return "Richtig!"

geheim = random.randint(1,100)
geraten=0
versuche=0
while geraten != geheim:
    geraten = int(input("Tipp: "))
    versuche = versuche + 1
    print(hinweis(geraten, geheim))
print("Du hast", versuche, "Tipps gebraucht")
