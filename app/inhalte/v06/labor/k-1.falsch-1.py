n = int(input("Wie viele Personen? "))
anzahl = 0
for i in range(1, n + 1):
    for j in range(1, n + 1):
        if i != j:
            print(f"{i} und {j}")
            anzahl = anzahl + 1
print(f"Händedrücke: {anzahl}")
