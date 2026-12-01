def teilbar(a, b):
    return a % b == 0

letzte = int(input("Letzte Zahl: "))
gesagt = 0
zahl = 1
while zahl <= letzte:
    if teilbar(zahl, 3) or teilbar(zahl, 5):
        print("BUZZ!")
        gesagt += 1
    else:
        print(f"{zahl} ")
    zahl += 1
print(f"buzz = {gesagt}")
