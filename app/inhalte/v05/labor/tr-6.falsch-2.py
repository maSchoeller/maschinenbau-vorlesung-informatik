n = int(input("Wie viele Autos? "))
verstoesse = 0
summe = 0
for i in range(1, n + 1):
    tempo = int(input(f"Tempo Auto {i} in km/h: "))
    # Fehler: Die kleinere Grenze steht oben
    if tempo > 50:
        verstoesse = verstoesse + 1
        summe = summe + 30
    elif tempo > 70:
        verstoesse = verstoesse + 1
        summe = summe + 70
print(f"Verstöße: {verstoesse}, Bußgelder: {summe} Euro")
