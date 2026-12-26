import matplotlib.pyplot as plt

def lies_werte(name):
    werte = []
    with open(name) as datei:
        for zeile in datei:
            werte.append(float(zeile))
    return werte

def schwankung(werte):
    return round(max(werte) - min(werte), 2)

a = lies_werte("maschine_a.txt")
b = lies_werte("maschine_a.txt")

print(f"Maschine A: Mittelwert {sum(a) / len(a):.2f} mm, Schwankung {schwankung(a):.2f} mm")
print(f"Maschine B: Mittelwert {sum(b) / len(b):.2f} mm, Schwankung {schwankung(b):.2f} mm")

if schwankung(a) < schwankung(b):
    print("Maschine A arbeitet gleichmäßiger.")
elif schwankung(b) < schwankung(a):
    print("Maschine B arbeitet gleichmäßiger.")
else:
    print("Beide arbeiten gleichmäßig.")

plt.plot(a, "o-", label="Maschine A")
plt.plot(b, "o-", label="Maschine B")
plt.xlabel("Bolzen")
plt.ylabel("Durchmesser in mm")
plt.legend()
plt.show()
