import matplotlib.pyplot as plt

def lies_werte(name):
    werte = []
    # Lies die Datei name in die Liste.
    return werte

a = lies_werte("maschine_a.txt")
b = lies_werte("maschine_b.txt")

# Rechne und vergleiche hier.

plt.plot(a, "o-", label="Maschine A")
# Hier fehlt die Linie für Maschine B.
plt.xlabel("Bolzen")
plt.ylabel("Durchmesser in mm")
plt.legend()
plt.show()
