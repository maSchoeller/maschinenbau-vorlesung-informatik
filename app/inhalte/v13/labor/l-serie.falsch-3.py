# Fehler: der vorherige Wert wird nie neu gesetzt
n = int(input("Wie viele Würfe? "))
folge = []
for i in range(n):
    folge.append(int(input("Wurf: ")))
vorher = folge[0]
serie = 0
beste = 0
for w in folge:
    if w == vorher:
        serie = serie + 1
    else:
        serie = 1
    if serie > beste:
        beste = serie
print(beste)
