code = int(input("Code: "))
# Fehler: if statt while, es wird nur einmal nachgefragt
if code != 4711:
    print("Falsch")
    code = int(input("Code: "))
print("Tür offen")
