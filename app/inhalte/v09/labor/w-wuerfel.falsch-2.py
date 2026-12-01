import random

def bewerte(tipp, wurf):
    if tipp == wurf:
        text = "Treffer"
    else:
        text = "Treffer! Es war " + str(wurf)
    return text

wurf = random.randint(1, 6)
tipp = int(input("Dein Tipp (1 bis 6): "))
print(bewerte(tipp, wurf))
