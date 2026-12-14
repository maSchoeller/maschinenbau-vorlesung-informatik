def geht_auf(k, p):
    return k % p == 0

k = int(input("Kekse: "))
p = int(input("Personen: "))
print("Pro Kopf", int(k / p), "Rest", k % p)
if geht_auf(k, p):
    print("Es geht auf, alle sind zufrieden")
else:
    print("Es geht nicht auf")
