def preis(grund, stueck, anzahl):
    summe = grund + stueck * anzahl
    if anzahl >= 10:
        summe = summe * 0.9
    return summe

grund = float(input("Grundpreis: "))
stueck = float(input("Preis je Stück: "))
anzahl = int(input("Wie viele? "))
betrag = preis(grund, stueck, anzahl)
print(f"Zu zahlen: {betrag:.2f} Euro")
