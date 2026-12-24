def preis(grund, stueck, anzahl):
    # Rabatt nur auf die Stücke, nicht auf alles
    if anzahl >= 10:
        stueck = stueck * 0.9
    return grund + stueck * anzahl

grund = float(input("Grundpreis: "))
stueck = float(input("Preis je Stück: "))
anzahl = int(input("Wie viele? "))
print(f"Zu zahlen: {preis(grund, stueck, anzahl):.2f} Euro")
