# Fehler: Ein Zehntel der Temperatur statt des Abstands zur Raumtemperatur
t = int(input("Starttemperatur in Grad: "))
for i in range(1, 11):
    t = t - 0.1 * t
    print(f"Minute {i}: {t:.1f} Grad")
