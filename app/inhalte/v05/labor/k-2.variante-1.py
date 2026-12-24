g = int(input("Grenze: "))
nummer = 1
korn = 1
alle = 1
while not korn > g:
    korn = korn * 2
    alle = alle + korn
    nummer = nummer + 1
print("Feld", nummer, "hat", korn, "Körner, bis dahin", alle)
