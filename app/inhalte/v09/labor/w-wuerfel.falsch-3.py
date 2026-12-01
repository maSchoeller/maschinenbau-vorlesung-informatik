import random

def bewerte(tipp, wurf):
    if tipp == wurf:
        print("Treffer")
    print("Nein, es war", wurf)

wurf = random.randint(1, 6)
tipp = int(input("Dein Tipp (1 bis 6): "))
print(bewerte(tipp, wurf))
