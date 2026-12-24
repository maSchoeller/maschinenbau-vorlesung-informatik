# Fehler: richtige Antwort, aber ohne die verlangten Funktionen
jahr = int(input("Jahr: "))
if jahr % 400 == 0 or jahr % 4 == 0 and jahr % 100 != 0:
    print(jahr, "ist ein Schaltjahr")
else:
    print(jahr, "ist kein Schaltjahr")
