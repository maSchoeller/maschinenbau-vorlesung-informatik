import random

def wuerfeln():
    return random.randint(1, 6)

summe = 0
antwort = "ja"
while antwort == "ja":
    w = wuerfeln()
    print("Du hast", w, "gewürfelt")
    if w == 1:
        summe = 0
        antwort = "nein"
    else:
        summe = summe + w
        antwort = input("Weiter? ")
print("Ergebnis:", summe, "Punkte")
