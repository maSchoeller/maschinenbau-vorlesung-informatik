def glaette(werte):
    neu = []
    for i in range(len(werte)):
        if i > 0 and i < len(werte) - 1:
            teil = [werte[i - 1], werte[i], werte[i + 1]]
            neu.append(sum(teil) / 3)
        else:
            neu.append(werte[i])
    return neu

n = int(input("Anzahl (mindestens 1): "))
liste = []
for i in range(n):
    liste.append(float(input(f"Wert {i + 1}: ")))
print("Gemessen:", liste)
print("Geglättet:", glaette(liste))
