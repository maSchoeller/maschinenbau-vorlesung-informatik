def geht_auf(kekse, personen):
    # Fehler: Reihenfolge beim Rest vertauscht
    if personen % kekse == 0:
        return True
    else:
        return False

kekse = int(input("Wie viele Kekse? "))
personen = int(input("Wie viele Personen? "))
print(f"Jede Person bekommt {int(kekse / personen)}, übrig bleiben {kekse % personen}")
if geht_auf(kekse, personen):
    print("Es geht auf")
else:
    print("Es geht nicht auf")
