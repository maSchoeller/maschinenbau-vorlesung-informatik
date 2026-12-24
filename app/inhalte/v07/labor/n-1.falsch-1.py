# zeigt das Ergebnis an, gibt aber nichts zurück
def preis(grund, stueck, anzahl):
    summe = grund + stueck * anzahl
    if anzahl >= 10:
        summe = summe * 0.9
    print(f"Zu zahlen: {summe:.2f} Euro")

grund = float(input("Grundpreis: "))
stueck = float(input("Preis je Stück: "))
anzahl = int(input("Wie viele? "))
preis(grund, stueck, anzahl)
