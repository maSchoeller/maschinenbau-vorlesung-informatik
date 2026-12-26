import matplotlib.pyplot as plt

def lies_werte(name):
    werte = []
    with open(name) as datei:
        for zeile in datei:
            werte.append(float(zeile))
    return werte

a = lies_werte("maschine_a.txt")
b = lies_werte("maschine_b.txt")
sa = round(max(a) - min(a), 2)
sb = round(max(b) - min(b), 2)
print("Maschine A", round(sum(a) / len(a), 2), sa, "Maschine B", round(sum(b) / len(b), 2), sb)
if sa == sb:
    print("Beide sind gleich gut.")
else:
    if sa > sb:
        print("Gleichmäßiger arbeitet B.")
    else:
        print("A arbeitet gleichmäßiger.")
plt.plot(b)
plt.plot(a)
plt.show()
