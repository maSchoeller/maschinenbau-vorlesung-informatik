def geht_auf(kekse, personen):
    rest = kekse % personen
    if rest == 0:
        return True
    return False

kekse = int(input("Kekse: "))
personen = int(input("Personen: "))
print(kekse, "Kekse für", personen, "Personen")
print("Jede Person bekommt", int(kekse / personen))
print("Übrig bleiben", kekse % personen)
if geht_auf(kekse, personen) == True:
    print("Geht auf!")
else:
    print("Geht nicht auf.")
