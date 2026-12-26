# Fehler: Einheit fehlt
anzahl = int(input("Wie viele Messungen? "))
summe = 0
for i in range(anzahl):
    summe = summe + float(input("Durchmesser in mm: "))
print(f"Mittel: {summe / anzahl:.2f}")
