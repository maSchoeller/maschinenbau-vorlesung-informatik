# Fehler: der erste Wurf wird mit dem letzten verglichen
n = int(input("Wie viele Würfe? "))
folge = []
for i in range(n):
    folge.append(int(input("Wurf: ")))
serie = 1
beste = 1
for i in range(n):
    if folge[i] == folge[i - 1]:
        serie = serie + 1
    else:
        serie = 1
    if serie > beste:
        beste = serie
print(beste)
