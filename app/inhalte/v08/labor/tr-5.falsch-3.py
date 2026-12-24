# Fehler: richtige Ausgabe, aber ohne die Funktion geht_auf
kekse = int(input("Wie viele Kekse? "))
personen = int(input("Wie viele Personen? "))
rest = kekse % personen
print("Jede Person bekommt", int(kekse / personen), "übrig bleiben", rest)
if rest == 0:
    print("Es geht auf")
else:
    print("Es geht nicht auf")
