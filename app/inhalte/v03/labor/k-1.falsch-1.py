a = int(input("Stab 1 in cm: "))
b = int(input("Stab 2 in cm: "))
c = int(input("Stab 3 in cm: "))
# Fehler: gleichseitig wird nach gleichschenklig gefragt, und flach liegende Stäbe zählen noch als Dreieck
if a + b < c or a + c < b or b + c < a:
    print("Kein Dreieck")
elif a == b or b == c or a == c:
    print("Gleichschenklig")
elif a == b and b == c:
    print("Gleichseitig")
else:
    print("Ungleichseitig")
