def geht_auf(kekse, personen):
    if kekse % personen == 0:
        return True
    else:
        return False

kekse = int(input("Wie viele Kekse? "))
personen = int(input("Wie viele Personen? "))
je = int(kekse / personen)
rest = kekse % personen
print(f"Jede Person bekommt {je}, übrig bleiben {rest}")
if geht_auf(kekse, personen):
    print("Es geht auf")
else:
    print("Es geht nicht auf")
