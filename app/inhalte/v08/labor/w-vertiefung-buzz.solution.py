# Zählspiel Buzz: Ist eine Zahl durch 3 oder durch 5 teilbar, sagst du Buzz statt der Zahl.
def ist_teilbar(zahl, teiler):
    if zahl % teiler == 0:
        return True
    else:
        return False

grenze = int(input("Bis zu welcher Zahl? "))
anzahl = 0
for zahl in range(1, grenze + 1):
    if ist_teilbar(zahl, 3) or ist_teilbar(zahl, 5):
        print("Buzz")
        anzahl = anzahl + 1
    else:
        print(zahl)
print("Buzz:", anzahl)
