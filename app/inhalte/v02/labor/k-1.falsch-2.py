vorsprung = float(input("Vorsprung: "))
anna = float(input("Anna: "))
ben = float(input("Ben: "))
ta = (100 - vorsprung) / anna
tb = 100 / ben
if ta <= tb:
    print(f"Anna gewinnt, {tb - ta:.2f} Sekunden vor Ben")
print(f"Ben gewinnt, {ta - tb:.2f} Sekunden vor Anna")
