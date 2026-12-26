import random

n = int(input("Anzahl (1 bis 1000): "))
eins = 0
zwei = 0
drei = 0
vier = 0
fuenf = 0
sechs = 0
for i in range(n):
    w = random.randint(1, 6)
    if w == 1:
        eins = eins + 1
    elif w == 2:
        zwei = zwei + 1
    elif w == 3:
        drei = drei + 1
    elif w == 4:
        vier = vier + 1
    elif w == 5:
        fuenf = fuenf + 1
    else:
        sechs = sechs + 1
print("Ergebnis:")
print("Augenzahl 1 kam", eins, "mal")
print("Augenzahl 2 kam", zwei, "mal")
print("Augenzahl 3 kam", drei, "mal")
print("Augenzahl 4 kam", vier, "mal")
print("Augenzahl 5 kam", fuenf, "mal")
print("Augenzahl 6 kam", sechs, "mal")
