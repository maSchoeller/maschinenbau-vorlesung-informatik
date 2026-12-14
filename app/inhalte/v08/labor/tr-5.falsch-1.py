kekse = int(input("Wie viele Kekse? "))
personen = int(input("Wie viele Personen? "))
# Fehler: ohne int gibt es Bruchteile
je = kekse / personen
rest = kekse % personen
print(f"Jede Person bekommt {je}, übrig bleiben {rest}")
if rest == 0:
    print("Es geht auf")
else:
    print("Es geht nicht auf")
