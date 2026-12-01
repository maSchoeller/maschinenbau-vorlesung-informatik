personen = int(input())
anzahl = 0
print("Los geht es mit dem Händeschütteln")
for a in range(1, personen):
    for b in range(a + 1, personen + 1):
        print(f"{a} und {b}")
        anzahl += 1
print(f"Insgesamt {anzahl} Händedrücke.")
