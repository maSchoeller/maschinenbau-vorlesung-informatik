def preis(grund, stueck, anzahl):
    summe = grund + stueck * anzahl
    # erst ab 11 statt ab 10
    if anzahl > 10:
        summe = summe * 0.9
    return summe

grund = float(input("Grundpreis: "))
stueck = float(input("Preis je Stück: "))
anzahl = int(input("Wie viele? "))
print(f"Zu zahlen: {preis(grund, stueck, anzahl):.2f} Euro")
