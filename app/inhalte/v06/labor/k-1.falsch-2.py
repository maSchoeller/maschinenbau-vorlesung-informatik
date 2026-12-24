# Fehler: die innere Schleife beginnt bei i, Paare mit sich selbst zählen mit
n = int(input("Wie viele Personen? "))
anzahl = 0
for i in range(1, n + 1):
    for j in range(i, n + 1):
        print(f"{i} und {j}")
        anzahl = anzahl + 1
print(f"Händedrücke: {anzahl}")
