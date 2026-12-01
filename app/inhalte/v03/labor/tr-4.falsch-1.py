tempo = int(input("Tempo in km/h: "))
# Fehler: die Grenze 70 gehört schon zum Bußgeld
if tempo >= 70:
    print("Bußgeld")
elif tempo > 50:
    print("Verwarnung")
else:
    print("Alles in Ordnung")
