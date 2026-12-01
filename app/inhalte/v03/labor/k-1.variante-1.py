a = int(input("Stab 1 in cm: "))
b = int(input("Stab 2 in cm: "))
c = int(input("Stab 3 in cm: "))
lang = max(a, b, c)
rest = a + b + c - lang
print("Auswertung:")
if rest <= lang:
    print("Aus diesen Stäben wird kein Dreieck")
elif a == b == c:
    print("Das Dreieck ist gleichseitig")
elif a == b or b == c or a == c:
    print("Das Dreieck ist gleichschenklig")
else:
    print("Das Dreieck ist ungleichseitig")
