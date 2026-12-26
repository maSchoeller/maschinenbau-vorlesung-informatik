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
print("A im Mittel", round(sum(a) / len(a), 2), "Unterschied", sa)
print("B im Mittel", round(sum(b) / len(b), 2), "Unterschied", sb)
if sa == sb:
    print("Beide Maschinen sind gleich gleichmäßig.")
else:
    if sa > sb:
        print("Gleichmäßiger ist Maschine B, nicht Maschine A.")
    else:
        print("Maschine A ist gleichmäßiger als Maschine B.")
plt.plot(b)
plt.plot(a)
plt.show()
