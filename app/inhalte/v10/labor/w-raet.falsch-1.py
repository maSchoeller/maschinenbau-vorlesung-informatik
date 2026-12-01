# Fehler: Der Treffer zählt nicht mit, es wird nur bei größer und kleiner gezählt
unten = 1
oben = 100
versuche = 0
antwort = ""
while antwort != "richtig":
    tipp = int((unten + oben) / 2)
    antwort = input(f"Ist es {tipp}? (größer / kleiner / richtig) ")
    if antwort == "größer":
        unten = tipp + 1
        versuche = versuche + 1
    elif antwort == "kleiner":
        oben = tipp - 1
        versuche = versuche + 1
print(f"Gefunden nach {versuche} Versuchen")
