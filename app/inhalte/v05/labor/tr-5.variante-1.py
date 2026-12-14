anzahl = int(input("Tage: "))
beste = 0
nummer = 0
for i in range(1, anzahl + 1):
    grad = int(input("Grad: "))
    if i == 1 or grad > beste:
        beste = grad
        nummer = i
print("Der wärmste Tag ist Tag", nummer, "mit", beste, "Grad")
